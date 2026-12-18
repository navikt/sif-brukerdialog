import { Arbeidsgivere } from '@sif/api/k9-brukerdialog-prosessering';
import { YesOrNo } from '@sif/rhf';
import { Næringstype, OpptjeningAktivitet, UtenlandskNæringstype } from '@sif/soknad-forms';
import { createISODate } from '@sif/utils';
import { act, ReactNode } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { FormProvider, useForm, UseFormReturn } from 'react-hook-form';
import { IntlProvider } from 'react-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { applicationIntlMessages } from '../../../i18n';
import { ArbeidssituasjonSøknadsdata } from '../../../types/ArbeidssituasjonSoknadsdata';
import { ArbeidssituasjonSteg } from '../ArbeidssituasjonSteg';
import { ArbeidssituasjonFormValues, Frilanstype } from '../types';

let initialValues: ArbeidssituasjonFormValues;
let methods: UseFormReturn<ArbeidssituasjonFormValues>;
let arbeidsgivere: Arbeidsgivere;
let visNormalarbeidstidForIkkeFrilanser: boolean;
let hentingFeilet: boolean;
const commit = vi.fn();
const lagre = vi.fn(() => JSON.parse(JSON.stringify(methods.getValues())));

vi.mock('@app/setup/appEnv', () => ({
    getAppEnv: () => ({
        SIF_PUBLIC_FEATURE_NORMALARBEIDST_IKKE_FRILANSER: visNormalarbeidstidForIkkeFrilanser ? 'on' : 'off',
    }),
}));

vi.mock('@sif/api/k9-brukerdialog-prosessering', () => ({
    useArbeidsgivere: () => ({
        data: arbeidsgivere,
        isPending: false,
        isSuccess: !hentingFeilet,
        isError: hentingFeilet,
    }),
}));

vi.mock('@sif/soknad-app', () => ({
    SøknadStep: ({ children }: { children: ReactNode }) => children,
    SøknadStepForm: ({
        children,
        methods: formMethods,
        onSubmit,
    }: {
        children: ReactNode;
        methods: UseFormReturn<ArbeidssituasjonFormValues>;
        onSubmit: (values: ArbeidssituasjonFormValues) => void;
    }) => (
        <FormProvider {...formMethods}>
            <form onSubmit={formMethods.handleSubmit(onSubmit)}>{children}</form>
        </FormProvider>
    ),
    useStepData: () => ({
        lagretData: { fraOgMed: createISODate('2026-06-01'), tilOgMed: createISODate('2026-06-10') },
    }),
    useMellomlagring: () => ({ lagre }),
    useSøknadStepForm: ({
        toSøknadsdata,
    }: {
        toSøknadsdata: (values: ArbeidssituasjonFormValues) => ArbeidssituasjonSøknadsdata | undefined;
    }) => {
        methods = useForm<ArbeidssituasjonFormValues>({ defaultValues: initialValues });
        return { methods, onSubmit: (values: ArbeidssituasjonFormValues) => commit(toSøknadsdata(values)) };
    },
}));

describe('spørsmålsflyten i arbeidssituasjon', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        commit.mockClear();
        lagre.mockClear();
        initialValues = {
            frilans: { harHattInntektSomFrilanser: YesOrNo.NO },
            selvstendig: { harHattInntektSomSN: YesOrNo.NO },
            omsorgsstønad: { mottarOmsorgsstønad: YesOrNo.NO },
            fosterhjemsgodtgjørelse: { mottarFosterhjemsgodtgjørelse: YesOrNo.NO },
            harOpptjeningUtland: YesOrNo.NO,
            harUtenlandskNæring: YesOrNo.NO,
            harVærtEllerErVernepliktig: YesOrNo.NO,
        };
        arbeidsgivere = { organisasjoner: [] };
        visNormalarbeidstidForIkkeFrilanser = false;
        hentingFeilet = false;
        container = document.createElement('div');
        document.body.appendChild(container);
        root = createRoot(container);
    });

    afterEach(async () => {
        await act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    const renderSteg = async (locale: 'nb' | 'nn' = 'nb') => {
        await act(() =>
            root.render(
                <IntlProvider
                    locale={locale}
                    messages={applicationIntlMessages[locale]}
                    onError={(error) => {
                        throw error;
                    }}>
                    <ArbeidssituasjonSteg />
                </IntlProvider>,
            ),
        );
    };
    const input = (name: string) => container.querySelector<HTMLInputElement>(`input[name="${name}"]`);
    const hasTimeInput = (name: string) =>
        container.querySelector(`input[id="${name}-hours"]`) !== null &&
        container.querySelector(`input[id="${name}-minutes"]`) !== null;

    it('spør om normalarbeidstid for både ansatte og tidligere ansatte ved bytte av svar', async () => {
        arbeidsgivere = { organisasjoner: [{ organisasjonsnummer: '123', navn: 'Arbeidsgiver' }] };
        await renderSteg();
        expect(hasTimeInput('ansatt_arbeidsforhold.0.timerPerUke')).toBe(false);

        await act(() => methods.setValue('ansatt_arbeidsforhold.0.erAnsatt', YesOrNo.NO));
        expect(input('ansatt_arbeidsforhold.0.sluttetFørSøknadsperiode')).toBeNull();
        expect(hasTimeInput('ansatt_arbeidsforhold.0.timerPerUke')).toBe(true);
        expect(container.textContent).toContain(applicationIntlMessages.nb['arbeidsforhold.ikkeAnsatt.info']);
        await act(() => methods.setValue('ansatt_arbeidsforhold.0.erAnsatt', YesOrNo.YES));
        expect(hasTimeInput('ansatt_arbeidsforhold.0.timerPerUke')).toBe(true);
        expect(container.textContent).not.toContain(applicationIntlMessages.nb['arbeidsforhold.ikkeAnsatt.info']);
        await act(() => methods.setValue('ansatt_arbeidsforhold.0.erAnsatt', YesOrNo.NO));
        expect(hasTimeInput('ansatt_arbeidsforhold.0.timerPerUke')).toBe(true);
    });

    it.each(['nb', 'nn'] as const)('krever normalarbeidstid for tidligere ansatte på %s', async (locale) => {
        arbeidsgivere = { organisasjoner: [{ organisasjonsnummer: '123', navn: 'Arbeidsgiver' }] };
        await renderSteg(locale);
        await act(() => methods.setValue('ansatt_arbeidsforhold.0.erAnsatt', YesOrNo.NO));

        await act(async () => {
            expect(await methods.trigger('ansatt_arbeidsforhold.0.timerPerUke')).toBe(false);
        });
        expect(methods.getFieldState('ansatt_arbeidsforhold.0.timerPerUke').error?.message).toBeTruthy();

        await act(() => methods.setValue('ansatt_arbeidsforhold.0.timerPerUke', { hours: '20', minutes: '0' }));
        await act(() =>
            container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
        );
        expect(commit).toHaveBeenCalledWith(
            expect.objectContaining({
                arbeidsgivere: [
                    expect.objectContaining({
                        erAnsatt: false,
                        timerPerUke: 'PT20H0M',
                    }),
                ],
            }),
        );
    });

    it.each([true, false])(
        'spør om normalarbeidstid for frilansoppdrag hos ikke-frilanser bare når togglen er på (%s)',
        async (togglePå) => {
            visNormalarbeidstidForIkkeFrilanser = togglePå;
            arbeidsgivere = {
                organisasjoner: [],
                frilansoppdrag: [{ type: 'x', organisasjonsnummer: '999', navn: 'Oppdrag' }],
            };
            initialValues.frilans = {
                harHattInntektSomFrilanser: YesOrNo.NO,
                timerPerUke: { hours: '5', minutes: '0' },
            };
            await renderSteg();
            expect(hasTimeInput('frilans.timerPerUke')).toBe(togglePå);

            await act(() =>
                container
                    .querySelector('form')!
                    .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
            );
            expect(commit.mock.calls[0][0].frilans.timerPerUke).toEqual(togglePå ? 'PT5H0M' : undefined);
        },
    );

    it('venter på antall virksomheter før registrering og viser veiledning ved flere', async () => {
        initialValues.selvstendig = { harHattInntektSomSN: YesOrNo.YES };
        await renderSteg();
        const registrer = () =>
            [...container.querySelectorAll('button')].find(
                (button) => button.textContent === applicationIntlMessages.nb['selvstendig.infoDialog.registrerKnapp'],
            );
        expect(registrer()).toBeUndefined();
        await act(() => methods.setValue('selvstendig.harFlereVirksomheter', YesOrNo.NO));
        expect(registrer()).toBeDefined();
        await act(() => methods.setValue('selvstendig.harFlereVirksomheter', YesOrNo.YES));
        expect(container.textContent).toContain(
            applicationIntlMessages.nb['selvstendig.veileder.flereAktiveVirksomheter'],
        );
    });

    it('fjerner virksomheten fra steget og mellomlagrer slettingen', async () => {
        initialValues.selvstendig = {
            harHattInntektSomSN: YesOrNo.YES,
            harFlereVirksomheter: YesOrNo.NO,
            virksomhet: {
                id: 'virksomhet',
                navnPåVirksomheten: 'Eksempel AS',
                næringstype: Næringstype.ANNEN,
                fom: createISODate('2025-01-01'),
                registrertINorge: YesOrNo.YES,
                harRegnskapsfører: YesOrNo.NO,
            },
        };
        await renderSteg();

        const fjern = [...container.querySelectorAll('button')].find(
            (button) => button.textContent === 'Fjern virksomhet',
        );
        await act(() => fjern!.click());

        expect(container.textContent).not.toContain('Eksempel AS');
        expect(container.textContent).toContain('Registrer virksomhet');
        expect(lagre).toHaveBeenCalledTimes(1);
        expect(lagre.mock.results[0].value.selvstendig.virksomhet).toBeUndefined();
    });

    it('mellomlagrer når siste oppføring fjernes fra hver av utenlandslistene', async () => {
        initialValues.harOpptjeningUtland = YesOrNo.YES;
        initialValues.opptjeningUtland = [
            {
                id: 'opptjening',
                navn: 'Eksempel AB',
                landkode: 'SE',
                opptjeningType: OpptjeningAktivitet.ARBEIDSTAKER,
                fom: createISODate('2026-01-01'),
                tom: createISODate('2026-02-01'),
            },
        ];
        initialValues.harUtenlandskNæring = YesOrNo.YES;
        initialValues.utenlandskNæring = [
            {
                id: 'næring',
                navnPåVirksomheten: 'Eksempel ApS',
                land: 'DK',
                næringstype: UtenlandskNæringstype.ANNEN,
                fraOgMed: createISODate('2026-01-01'),
            },
        ];
        await renderSteg();

        await act(() =>
            container.querySelector<HTMLButtonElement>('button[aria-label^="Fjern "][aria-label$="Sverige"]')!.click(),
        );
        expect(lagre.mock.results[0].value.opptjeningUtland).toEqual([]);

        await act(() => container.querySelector<HTMLButtonElement>('button[aria-label="Fjern Danmark"]')!.click());
        expect(lagre.mock.results[1].value.utenlandskNæring).toEqual([]);
        expect(lagre).toHaveBeenCalledTimes(2);
    });

    it('viser fosterhjem før omsorgsstønad og avgrenser honoraroppfølging til dem som mister honorar', async () => {
        await renderSteg();
        const navn = [...container.querySelectorAll('input[type="radio"]')].map((element) =>
            element.getAttribute('name'),
        );
        expect(navn.indexOf('fosterhjemsgodtgjørelse.mottarFosterhjemsgodtgjørelse')).toBeLessThan(
            navn.indexOf('omsorgsstønad.mottarOmsorgsstønad'),
        );
        await act(() =>
            methods.setValue('frilans', { harHattInntektSomFrilanser: YesOrNo.YES, frilanstype: Frilanstype.HONORAR }),
        );
        expect(input('frilans.misterHonorar')).not.toBeNull();
        expect(input('frilans.startetFørSisteTreHeleMåneder')).toBeNull();
        await act(() => methods.setValue('frilans.misterHonorar', YesOrNo.NO));
        expect(hasTimeInput('frilans.timerPerUke')).toBe(false);
        await act(() => methods.setValue('frilans.misterHonorar', YesOrNo.YES));
        expect(input('frilans.startetFørSisteTreHeleMåneder')).not.toBeNull();
        expect(hasTimeInput('frilans.timerPerUke')).toBe(true);
    });

    it('fjerner skjult vernepliktsvar når søker oppgir en inntektsgivende arbeidsform', async () => {
        await renderSteg();
        expect(input('harVærtEllerErVernepliktig')).not.toBeNull();
        await act(() => methods.setValue('frilans.harHattInntektSomFrilanser', YesOrNo.YES));
        expect(input('harVærtEllerErVernepliktig')).toBeNull();
        expect(methods.getValues('harVærtEllerErVernepliktig')).toBeUndefined();
    });

    it.each(['nb', 'nn'] as const)('validerer stønadsdatoer, timetall og frikjøpsbeskrivelse på %s', async (locale) => {
        initialValues.omsorgsstønad = {
            mottarOmsorgsstønad: YesOrNo.YES,
            mottarOmsorgsstønadIHelePerioden: YesOrNo.NO,
            starterUndeveis: YesOrNo.YES,
            startdato: createISODate('2026-06-08'),
            slutterUnderveis: YesOrNo.YES,
            sluttdato: createISODate('2026-06-02'),
            antallTimer: { hours: '0', minutes: '30' },
        };
        initialValues.fosterhjemsgodtgjørelse = {
            mottarFosterhjemsgodtgjørelse: YesOrNo.YES,
            erFrikjøptFraJobb: YesOrNo.YES,
            frikjøptBeskrivelse: ' ',
        };
        await renderSteg(locale);
        await act(async () => {
            expect(await methods.trigger(['omsorgsstønad', 'fosterhjemsgodtgjørelse'])).toBe(false);
        });
        expect(methods.getFieldState('omsorgsstønad.startdato').error?.message).toBeTruthy();
        expect(methods.getFieldState('omsorgsstønad.sluttdato').error?.message).toBeTruthy();
        expect(methods.getFieldState('omsorgsstønad.antallTimer').error?.message).toBe(
            String(
                applicationIntlMessages[locale][
                    'arbeidssituasjonForm.validation.omsorgsstønad.antallTimer.durationIsTooShort'
                ],
            ).replace('{min}', '1 time'),
        );
        expect(methods.getFieldState('fosterhjemsgodtgjørelse.frikjøptBeskrivelse').error?.message).toBeTruthy();
    });

    it('viser melding om ugyldig tid for omsorgsstønad', async () => {
        initialValues.omsorgsstønad = {
            mottarOmsorgsstønad: YesOrNo.YES,
            mottarOmsorgsstønadIHelePerioden: YesOrNo.YES,
            antallTimer: { hours: '1', minutes: '60' },
        };
        await renderSteg();
        await act(async () => {
            expect(await methods.trigger('omsorgsstønad.antallTimer')).toBe(false);
        });
        expect(methods.getFieldState('omsorgsstønad.antallTimer').error?.message).toBe(
            'Du må oppgi en gyldig tid for hvor mange timer og minutter du normalt mottar i omsorgsstønad.',
        );
    });

    it('beholder redigerte svar ved omvalg, men lagrer ikke skjulte fosterhjemsperioder', async () => {
        initialValues.fosterhjemsgodtgjørelse = {
            mottarFosterhjemsgodtgjørelse: YesOrNo.YES,
            erFrikjøptFraJobb: YesOrNo.NO,
            mottarFosterhjemsgodtgjørelseIHelePerioden: YesOrNo.NO,
            starterUndeveis: YesOrNo.YES,
            startdato: createISODate('2026-06-02'),
        };
        await renderSteg();
        await act(() => methods.setValue('fosterhjemsgodtgjørelse.mottarFosterhjemsgodtgjørelse', YesOrNo.NO));
        expect(methods.getValues('fosterhjemsgodtgjørelse.startdato')).toBe('2026-06-02');
        await act(() =>
            container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })),
        );
        expect(commit).toHaveBeenCalledOnce();
        expect(commit.mock.calls[0][0].fosterhjemsgodtgjørelse).toEqual({
            mottarFosterhjemsgodtgjørelse: false,
            erFrikjøptFraJobb: undefined,
            frikjøptBeskrivelse: undefined,
            mottarHelePerioden: undefined,
            startdato: undefined,
            sluttdato: undefined,
        });
    });

    it('skiller feil ved henting fra ingen registrerte arbeidsgivere', async () => {
        hentingFeilet = true;
        await renderSteg();
        expect(container.textContent).toContain(applicationIntlMessages.nb['hentArbeidsforholdFeiletInfo.tekst.2']);
        expect(container.textContent).not.toContain(
            applicationIntlMessages.nb['steg.arbeidssituasjon.veileder.ingenArbeidsgiverFunnet'],
        );
    });
});
