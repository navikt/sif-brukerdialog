import type { ArbeidssituasjonSøknadsdata } from '@app/types/Soknadsdata';
import type { Arbeidsgivere } from '@sif/api/k9-brukerdialog-prosessering';
import { YesOrNo } from '@sif/rhf';
import { createISODate } from '@sif/utils';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FormProvider, useForm, type UseFormReturn } from 'react-hook-form';
import { IntlProvider } from 'react-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { applicationIntlMessages } from '../../../i18n';
import { ArbeidssituasjonSteg } from '../ArbeidssituasjonSteg';
import type { ArbeidssituasjonFormValues } from '../types';

let methods: UseFormReturn<ArbeidssituasjonFormValues>;
let arbeidsgivere: Arbeidsgivere;
let hentingFeilet = false;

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
        lagretData: {
            søknadsperiode: { fraOgMed: '2026-10-01', tilOgMed: '2026-10-31' },
        },
    }),
    useMellomlagring: () => ({ lagre: vi.fn() }),
    useSøknadStepForm: ({
        toSøknadsdata,
    }: {
        toSøknadsdata: (values: ArbeidssituasjonFormValues) => ArbeidssituasjonSøknadsdata | undefined;
    }) => {
        methods = useForm<ArbeidssituasjonFormValues>({
            defaultValues: {
                frilans: { harHattInntektSomFrilanser: YesOrNo.NO },
                selvstendig: { harHattInntektSomSN: YesOrNo.NO },
                harOpptjeningUtland: YesOrNo.NO,
                harUtenlandskNæring: YesOrNo.NO,
            },
        });
        return {
            methods,
            onSubmit: (values: ArbeidssituasjonFormValues) => toSøknadsdata(values),
        };
    },
}));

describe('ArbeidssituasjonSteg', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        arbeidsgivere = { organisasjoner: [] };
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

    it('viser frilansoppdrag med periode og venter med normaltimer til datoene er oppgitt', async () => {
        arbeidsgivere = {
            organisasjoner: [],
            frilansoppdrag: [
                {
                    type: 'Organisasjon',
                    navn: 'Oppdrag AS',
                    organisasjonsnummer: '999999999',
                    ansattFom: createISODate('2025-09-01'),
                },
            ],
        };
        await renderSteg();

        expect(container.textContent).toContain('Om deg som frilanser');
        expect(container.textContent).toContain('Periode: fra 1. sep. 2025 - pågående');
        expect(container.querySelector('input[name="frilans.jobberNormaltTimer"]')).toBeNull();

        await act(() => methods.setValue('frilans.jobberFortsattSomFrilans', YesOrNo.YES));
        expect(container.querySelector('input[name="frilans.jobberNormaltTimer"]')).toBeNull();

        await act(() => methods.setValue('frilans.startdato', '2025-09-01'));
        expect(container.querySelector('input[name="frilans.jobberNormaltTimer"]')).not.toBeNull();
    });

    it('skiller feil ved henting fra ingen registrerte arbeidsgivere', async () => {
        hentingFeilet = true;
        await renderSteg();

        expect(container.textContent).toContain(applicationIntlMessages.nb['hentArbeidsforholdFeiletInfo.tekst.2']);
        expect(container.textContent).not.toContain(
            applicationIntlMessages.nb['steg.arbeidssituasjon.veileder.ingenArbeidsgiverFunnet'],
        );
    });

    it('bruker nynorsk Skatteetaten-lenke', async () => {
        await renderSteg('nn');
        const lenke = [...container.querySelectorAll('a')].find(
            (element) => element.textContent === applicationIntlMessages.nn['frilanser.hjelpetekst.skatteetatenLenke'],
        );

        expect(lenke?.getAttribute('href')).toBe(
            'https://www.skatteetaten.no/nn/skjema/mine-inntekter-og-arbeidsforhold/',
        );
    });

    it('beholder frilanssvar når brukeren endrer svar til nei og tilbake', async () => {
        await renderSteg();
        await act(() =>
            methods.setValue('frilans', {
                harHattInntektSomFrilanser: YesOrNo.YES,
                startdato: '2025-09-01',
                jobberFortsattSomFrilans: YesOrNo.YES,
                jobberNormaltTimer: '20',
            }),
        );

        await act(() => methods.setValue('frilans.harHattInntektSomFrilanser', YesOrNo.NO));
        expect(methods.getValues('frilans.startdato')).toBe('2025-09-01');
        expect(methods.getValues('frilans.jobberNormaltTimer')).toBe('20');

        await act(() => methods.setValue('frilans.harHattInntektSomFrilanser', YesOrNo.YES));
        expect(container.querySelector<HTMLInputElement>('input[name="frilans.startdato"]')?.value).toBe('01.09.2025');
        expect(container.querySelector<HTMLInputElement>('input[name="frilans.jobberNormaltTimer"]')?.value).toBe('20');
    });
});
