import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useEffect, useState } from 'react';
import { Controller } from 'react-hook-form';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import { SøknadAppContext, SøknadAppContextValue } from '../../context/SøknadAppContext';
import { useMellomlagring } from '../../hooks/useMellomlagring';
import { useSøknadStepForm } from '../../hooks/useSøknadStepForm';
import { useStepNavigation } from '../../hooks/useStepNavigation';
import { createSøknadAppStore } from '../../store/createSøknadAppStore';
import { SøknadStepFormProvider, useSøknadStepFormContext } from '../SøknadStepFormContext';

const createContextValue = (
    store: ReturnType<typeof createSøknadAppStore>,
    lagreMellomlagring = vi.fn().mockResolvedValue(undefined),
): SøknadAppContextValue => ({
    store,
    config: { start: { route: 'start' } },
    stepOrder: ['start'],
    versjon: 1,
    basePath: '/soknad',
    applicationTitle: 'Test',
    resumeLaterUrl: 'https://www.nav.no/minside',
    lagreMellomlagring,
    slettMellomlagring: vi.fn().mockResolvedValue(undefined),
});

const LiveFormValues = ({ stepId, values }: { stepId: string; values: Record<string, unknown> }) => {
    const { registerGetValuesForStep, unregisterGetValuesForStep } = useSøknadStepFormContext();

    useEffect(() => {
        registerGetValuesForStep(stepId, () => values);
        return () => unregisterGetValuesForStep(stepId);
    }, [stepId, values, registerGetValuesForStep, unregisterGetValuesForStep]);

    return null;
};

const SaveButton = () => {
    const { lagre } = useMellomlagring();
    return <button onClick={() => void lagre()}>Lagre</button>;
};

const FormThatSavesOnUnmount = () => {
    const { registerGetValuesForStep, unregisterGetValuesForStep, setFormValuesForStep, shouldSaveOnUnmountForStep } =
        useSøknadStepFormContext();

    useEffect(() => {
        registerGetValuesForStep('start', () => ({ gammelVerdi: true }));
        return () => {
            unregisterGetValuesForStep('start');
            if (shouldSaveOnUnmountForStep('start')) {
                setFormValuesForStep('start', { gammelVerdi: true });
            }
        };
    }, [registerGetValuesForStep, unregisterGetValuesForStep, setFormValuesForStep, shouldSaveOnUnmountForStep]);

    return null;
};

const ClearAndUnmountButton = () => {
    const [showForm, setShowForm] = useState(true);
    const { clearAllFormValues, draftFormValues } = useSøknadStepFormContext();

    return (
        <>
            {showForm ? <FormThatSavesOnUnmount /> : null}
            <button
                onClick={() => {
                    clearAllFormValues();
                    setShowForm(false);
                }}>
                Avbryt
            </button>
            <output>{JSON.stringify(draftFormValues)}</output>
        </>
    );
};

const ArbeidstidForm = () => {
    const { methods } = useSøknadStepForm({
        stepId: 'arbeidstid',
        toFormValues: () => ({ fravær: { valg: '', timer: '' } }),
        toSøknadsdata: (values) => values,
        formOptions: { shouldUnregister: true },
    });
    const { navigateToPreviousStep } = useStepNavigation();

    return (
        <>
            <Controller
                control={methods.control}
                name="fravær.valg"
                render={({ field }) => <input aria-label="Fravær" {...field} value={field.value ?? ''} />}
            />
            <Controller
                control={methods.control}
                name="fravær.timer"
                render={({ field }) => <input aria-label="Timer" {...field} value={field.value ?? ''} />}
            />
            <button onClick={() => navigateToPreviousStep('arbeidstid')}>Forrige steg</button>
        </>
    );
};

describe('SøknadStepFormContext', () => {
    it('beholder nøstede svar i skjema og mellomlagring etter tilbake og videre', () => {
        const config = { start: { route: 'start' }, arbeidstid: { route: 'arbeidstid' } };
        const stepOrder = ['start', 'arbeidstid'];
        const store = createSøknadAppStore({ config, stepOrder });
        store.getState().init({ versjon: 1, resumeStepId: 'arbeidstid', søknadsdata: {} });

        render(
            <QueryClientProvider client={new QueryClient()}>
                <MemoryRouter initialEntries={['/soknad/arbeidstid']}>
                    <SøknadStepFormProvider>
                        <SøknadAppContext.Provider value={{ ...createContextValue(store), config, stepOrder }}>
                            <Routes>
                                <Route path="/soknad/start" element={<Link to="/soknad/arbeidstid">Neste steg</Link>} />
                                <Route path="/soknad/arbeidstid" element={<ArbeidstidForm />} />
                            </Routes>
                        </SøknadAppContext.Provider>
                    </SøknadStepFormProvider>
                </MemoryRouter>
            </QueryClientProvider>,
        );

        fireEvent.change(screen.getByRole('textbox', { name: 'Fravær' }), { target: { value: 'Delvis borte' } });
        fireEvent.change(screen.getByRole('textbox', { name: 'Timer' }), { target: { value: '2' } });
        fireEvent.click(screen.getByRole('button', { name: 'Forrige steg' }));
        fireEvent.click(screen.getByRole('link', { name: 'Neste steg' }));

        expect.soft(screen.getByRole<HTMLInputElement>('textbox', { name: 'Fravær' }).value).toBe('Delvis borte');
        expect.soft(screen.getByRole<HTMLInputElement>('textbox', { name: 'Timer' }).value).toBe('2');
        expect(store.getState().persistedFormValues.arbeidstid).toEqual({
            fravær: { valg: 'Delvis borte', timer: '2' },
        });
    });

    it('beholder persisterte verdier fra tidligere mellomlagring ved ny lagring', async () => {
        const store = createSøknadAppStore({ config: { start: { route: 'start' } }, stepOrder: ['start'] });
        store.getState().init({
            versjon: 1,
            resumeStepId: 'start',
            søknadsdata: {},
            persistedFormValues: { tidligereSteg: { bevart: true } },
        });
        const lagreMellomlagring = vi.fn().mockResolvedValue(undefined);

        render(
            <SøknadStepFormProvider>
                <SøknadAppContext.Provider value={createContextValue(store, lagreMellomlagring)}>
                    <LiveFormValues stepId="start" values={{ nytt: true }} />
                    <SaveButton />
                </SøknadAppContext.Provider>
            </SøknadStepFormProvider>,
        );

        fireEvent.click(screen.getByRole('button', { name: 'Lagre' }));

        await waitFor(() =>
            expect(lagreMellomlagring).toHaveBeenCalledWith(
                expect.objectContaining({
                    persistedFormValues: {
                        tidligereSteg: { bevart: true },
                        start: { nytt: true },
                    },
                }),
            ),
        );
    });

    it('lar ikke unmount lagre gamle skjemaverdier etter avbryt', () => {
        render(
            <SøknadStepFormProvider>
                <ClearAndUnmountButton />
            </SøknadStepFormProvider>,
        );

        fireEvent.click(screen.getByRole('button', { name: 'Avbryt' }));

        expect(screen.getByRole('status').textContent).toBe('{}');
    });
});
