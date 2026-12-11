import { YesOrNo } from '@sif/rhf';
import { dateToISODate } from '@sif/utils';
import { act, ReactNode } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { FormProvider, useForm, UseFormReturn } from 'react-hook-form';
import { IntlProvider } from 'react-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { applicationIntlMessages } from '../../../i18n';
import { SøknadsperiodeSteg } from '../SøknadsperiodeSteg';
import { SøknadsperiodeFormValues } from '../types';

let initialValues: SøknadsperiodeFormValues;
let methods: UseFormReturn<SøknadsperiodeFormValues>;

vi.mock('@sif/soknad-app', () => ({
    SøknadStep: ({ children }: { children: ReactNode }) => children,
    SøknadStepForm: ({
        children,
        methods: formMethods,
    }: {
        children: ReactNode;
        methods: UseFormReturn<SøknadsperiodeFormValues>;
    }) => <FormProvider {...formMethods}>{children}</FormProvider>,
    useStepData: () => ({}),
    useSøknadStepForm: () => {
        methods = useForm<SøknadsperiodeFormValues>({ defaultValues: initialValues });
        return { methods };
    },
}));

vi.mock('@sif/soknad-forms', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@sif/soknad-forms')>()),
    UtenlandsoppholdListAndDialog: ({ addButtonLabel }: { addButtonLabel: ReactNode }) => (
        <button type="button">{addButtonLabel}</button>
    ),
    FerieuttakListAndDialog: ({ addButtonLabel }: { addButtonLabel: ReactNode }) => (
        <button type="button">{addButtonLabel}</button>
    ),
}));

describe('SøknadsperiodeSteg', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        initialValues = {
            skalOppholdeSegIUtlandetIPerioden: YesOrNo.YES,
            skalTaUtFerieIPerioden: YesOrNo.YES,
        };
        container = document.createElement('div');
        document.body.appendChild(container);
        root = createRoot(container);
    });

    afterEach(async () => {
        await act(() => root.unmount());
        container.remove();
        vi.unstubAllGlobals();
    });

    const renderSteg = async () => {
        await act(() =>
            root.render(
                <IntlProvider locale="nb" messages={applicationIntlMessages.nb}>
                    <SøknadsperiodeSteg />
                </IntlProvider>,
            ),
        );
    };

    it('lar søkeren legge til utenlandsopphold og ferie før søknadsperioden er fylt ut', async () => {
        await renderSteg();

        const buttons = Array.from(container.querySelectorAll('button')).map((button) => button.textContent);
        expect(buttons).toContain('Legg til utenlandsopphold');
        expect(buttons).toContain('Legg til ferie');
    });

    it('krever registrerte perioder ved ja, men ikke etter at svaret endres til nei', async () => {
        await renderSteg();

        await act(async () => {
            expect(await methods.trigger(['utenlandsoppholdIPerioden', 'ferieuttakIPerioden'])).toBe(false);
        });
        await act(() => {
            methods.setValue('skalOppholdeSegIUtlandetIPerioden', YesOrNo.NO);
            methods.setValue('skalTaUtFerieIPerioden', YesOrNo.NO);
        });

        await act(async () => {
            expect(await methods.trigger(['utenlandsoppholdIPerioden', 'ferieuttakIPerioden'])).toBe(true);
        });
    });

    it('beholder registrerte perioder når søknadsperioden endres', async () => {
        initialValues = {
            ...initialValues,
            periodeFra: '2026-06-01',
            periodeTil: '2026-06-10',
            utenlandsoppholdIPerioden: [
                {
                    type: 'innenfor_eøs',
                    id: 'opphold-1',
                    fom: dateToISODate('2026-06-03'),
                    tom: dateToISODate('2026-06-05'),
                    landkode: 'SWE',
                    erUtenforEØS: false,
                    erSammenMedBarnet: true,
                },
            ],
            ferieuttakIPerioden: [
                { id: 'ferie-1', from: dateToISODate('2026-06-08'), to: dateToISODate('2026-06-09') },
            ],
        };
        await renderSteg();

        await act(() => methods.setValue('periodeTil', '2026-06-12'));

        expect(methods.getValues('utenlandsoppholdIPerioden')).toEqual(initialValues.utenlandsoppholdIPerioden);
        expect(methods.getValues('ferieuttakIPerioden')).toEqual(initialValues.ferieuttakIPerioden);
    });
});
