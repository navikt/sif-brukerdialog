import { act, renderHook } from '@testing-library/react';
import { PropsWithChildren } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import { SøknadStepFormProvider, useSøknadStepFormContext } from '../../consistency/SøknadStepFormContext';
import { SøknadAppContext, SøknadAppContextValue } from '../../context/SøknadAppContext';
import { createSøknadAppStore } from '../../store/createSøknadAppStore';
import { StepDefinition } from '../../types';
import { useCheckConsistency } from '../useCheckConsistency';
import { useStepData } from '../useStepData';

const stepOrder = ['omsorgstilbud', 'nattevåk', 'medlemskap'];

const config: Record<string, StepDefinition> = {
    omsorgstilbud: { route: 'omsorgstilbud' },
    nattevåk: {
        route: 'nattevak',
        isIncluded: (d) => (d['omsorgstilbud'] as { ja?: boolean } | undefined)?.ja === true,
    },
    medlemskap: { route: 'medlemskap' },
};

const nattevåkData = { nattevåk: true };

const renderFlyt = () => {
    const store = createSøknadAppStore({ config, stepOrder });
    store.getState().init({
        versjon: 1,
        resumeStepId: 'medlemskap',
        søknadsdata: { omsorgstilbud: { ja: true }, nattevåk: nattevåkData },
        persistedFormValues: { nattevåk: nattevåkData },
    });

    const contextValue: SøknadAppContextValue = {
        store,
        config,
        stepOrder,
        versjon: 1,
        basePath: '/soknad',
        applicationTitle: 'Test',
        resumeLaterUrl: 'https://www.nav.no/minside',
        lagreMellomlagring: vi.fn().mockResolvedValue(undefined),
        slettMellomlagring: vi.fn().mockResolvedValue(undefined),
        formValuesToSøknadsdata: (_stepId, formValues) => formValues,
    };

    const wrapper = ({ children }: PropsWithChildren) => (
        <MemoryRouter>
            <SøknadAppContext.Provider value={contextValue}>
                <SøknadStepFormProvider>{children}</SøknadStepFormProvider>
            </SøknadAppContext.Provider>
        </MemoryRouter>
    );

    const { result } = renderHook(
        () => ({
            omsorgstilbud: useStepData('omsorgstilbud'),
            nattevåk: useStepData('nattevåk'),
            inconsistentStepId: useCheckConsistency('medlemskap'),
            formContext: useSøknadStepFormContext(),
        }),
        { wrapper },
    );

    // Utkast lagret ved unmount etter tilbake-navigering via nattevåk-steget
    act(() => result.current.formContext.setFormValuesForStep('nattevåk', nattevåkData));

    return { store, result };
};

describe('useStepData — steg som faller ut', () => {
    it('rydder utkast og persisterte verdier, og blokkerer ikke senere steg', async () => {
        const { store, result } = renderFlyt();

        await act(() => result.current.omsorgstilbud.commit({ ja: false }));

        expect(result.current.formContext.draftFormValues['nattevåk']).toBeUndefined();
        expect(store.getState().persistedFormValues['nattevåk']).toBeUndefined();
        expect(result.current.inconsistentStepId).toBeUndefined();
    });

    it('gir ingen gamle svar når steget inkluderes igjen', async () => {
        const { result } = renderFlyt();

        await act(() => result.current.omsorgstilbud.commit({ ja: false }));
        await act(() => result.current.omsorgstilbud.commit({ ja: true }));

        expect(result.current.nattevåk.lagretData).toBeUndefined();
        expect(result.current.nattevåk.draftFormValues).toBeUndefined();
    });

    it('varsler fortsatt om endret utkast for inkludert steg', () => {
        const { result } = renderFlyt();

        act(() => result.current.formContext.setFormValuesForStep('nattevåk', { nattevåk: false }));

        expect(result.current.inconsistentStepId).toBe('nattevåk');
    });
});
