import { YesOrNo } from '@sif/rhf';
import { dateToISODate } from '@sif/utils';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { FormProvider, useForm, type UseFormReturn } from 'react-hook-form';
import { IntlProvider } from 'react-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { applicationIntlMessages } from '../../../i18n';
import { ArbeidIPeriodeSpørsmål } from '../ArbeidIPeriodeSpørsmål';
import { getArbeidsukerIPerioden } from '../arbeidstidStegUtils';
import { ArbeiderIPeriodenSvar, type ArbeidstidAktivitet, type ArbeidstidFormValues } from '../types';

const aktivitet: ArbeidstidAktivitet = {
    id: 'frilans',
    type: 'FRILANSER',
    fieldPrefix: 'frilans',
    normalarbeidstid: { hours: '37', minutes: '30' },
    periode: { fraOgMed: dateToISODate('2026-06-01'), tilOgMed: dateToISODate('2026-06-14') },
};

describe('ArbeidIPeriodeSpørsmål', () => {
    let container: HTMLDivElement;
    let root: Root;
    let methods: UseFormReturn<ArbeidstidFormValues>;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.appendChild(container);
        root = createRoot(container);
    });

    afterEach(async () => {
        await act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    const renderSpørsmål = async (erLiktHverUke: YesOrNo) => {
        const TestForm = () => {
            methods = useForm<ArbeidstidFormValues>({
                defaultValues: {
                    frilans: {
                        arbeidIPeriode: {
                            arbeiderIPerioden: ArbeiderIPeriodenSvar.redusert,
                            erLiktHverUke,
                        },
                    },
                },
            });
            return (
                <FormProvider {...methods}>
                    <ArbeidIPeriodeSpørsmål aktivitet={aktivitet} mottarOmsorgsstønad={false} søkerFremITid={false} />
                </FormProvider>
            );
        };
        await act(() =>
            root.render(
                <IntlProvider locale="nb" messages={applicationIntlMessages.nb}>
                    <TestForm />
                </IntlProvider>,
            ),
        );
    };

    it('fjerner ukefeil når søkeren velger lik arbeidstid uten å fjerne timer eller andre aktiviteters feil', async () => {
        await renderSpørsmål(YesOrNo.NO);
        const uke = getArbeidsukerIPerioden(aktivitet.periode)[0];
        const ukefelt = `frilans.arbeidIPeriode.arbeidsuker.${uke.key}.snittTimerPerUke` as const;
        await act(async () => {
            methods.setValue(ukefelt, { hours: '101', minutes: '0' });
            expect(await methods.trigger('frilans.arbeidIPeriode.arbeidsuker')).toBe(false);
            methods.setError('selvstendig.arbeidIPeriode.snittTimerPerUke', { message: 'Feil' });
        });
        expect(methods.getFieldState(ukefelt).error).toBeDefined();

        await act(() => methods.setValue('frilans.arbeidIPeriode.erLiktHverUke', YesOrNo.YES));

        expect(methods.getFieldState('frilans.arbeidIPeriode.arbeidsuker').error).toBeUndefined();
        expect(methods.getValues(ukefelt)).toEqual({ hours: '101', minutes: '0' });
        expect(methods.getFieldState('selvstendig.arbeidIPeriode.snittTimerPerUke').error).toBeDefined();
        await act(async () => {
            expect(await methods.trigger('frilans.arbeidIPeriode.snittTimerPerUke')).toBe(false);
        });
    });

    it('fjerner feil på gjennomsnittstimer når søkeren velger varierende arbeidstid', async () => {
        await renderSpørsmål(YesOrNo.YES);
        await act(async () => {
            expect(await methods.trigger('frilans.arbeidIPeriode.snittTimerPerUke')).toBe(false);
        });
        expect(methods.getFieldState('frilans.arbeidIPeriode.snittTimerPerUke').error).toBeDefined();

        await act(() => methods.setValue('frilans.arbeidIPeriode.erLiktHverUke', YesOrNo.NO));

        expect(methods.getFieldState('frilans.arbeidIPeriode.snittTimerPerUke').error).toBeUndefined();
        await act(async () => {
            expect(await methods.trigger('frilans.arbeidIPeriode.arbeidsuker')).toBe(false);
        });
    });

    it.each([ArbeiderIPeriodenSvar.heltFravær, ArbeiderIPeriodenSvar.somVanlig])(
        'fjerner feil på oppfølgingsspørsmål når søkeren velger %s',
        async (svar) => {
            await renderSpørsmål(YesOrNo.NO);
            await act(async () => {
                expect(await methods.trigger('frilans.arbeidIPeriode.arbeidsuker')).toBe(false);
                methods.setError('frilans.arbeidIPeriode.erLiktHverUke', { message: 'Feil' });
            });

            await act(() => methods.setValue('frilans.arbeidIPeriode.arbeiderIPerioden', svar));

            expect(methods.getFieldState('frilans.arbeidIPeriode.arbeidsuker').error).toBeUndefined();
            expect(methods.getFieldState('frilans.arbeidIPeriode.erLiktHverUke').error).toBeUndefined();
        },
    );
});
