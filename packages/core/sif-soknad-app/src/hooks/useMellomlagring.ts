import { useCallback, useContext } from 'react';

import { SøknadStepContext } from '../components/SøknadStepContext';
import { useSøknadStepFormContext } from '../consistency/SøknadStepFormContext';
import { useSøknadAppContext } from '../context/SøknadAppContext';

/**
 * Hook for å lagre mellomlagring manuelt — inkluderer midlertidige skjemaverdier
 * for det aktive steget, slik at de kan gjenopprettes som defaultValues etter reload.
 *
 * Bygger persistedFormValues-blob ved å kombinere de to in-session draft-lagene:
 * - `draftFormValues` (context state): verdier for umonterte steg
 * - `getAllLiveFormValues()` (ref): verdier for montert steg
 * De er gjensidig utelukkende per stepId, så merge er trygt.
 *
 * Steget brukeren er på blir gjenopptakingspunkt. Det hentes fra `stepId` eller
 * SøknadStepContext. Utenfor et steg brukes `resumeStepId` fra storen.
 *
 * @example
 * ```tsx
 * const { lagre } = useMellomlagring();
 * await lagre();
 * ```
 */
export function useMellomlagring(stepId?: string): { lagre: () => Promise<void> } {
    const { store, versjon, lagreMellomlagring } = useSøknadAppContext();
    const stepContext = useContext(SøknadStepContext);
    const currentStepId = stepId ?? stepContext?.stepId;
    const { draftFormValues, getAllLiveFormValues } = useSøknadStepFormContext();

    const lagre = useCallback(async (): Promise<void> => {
        const state = store.getState();
        const { resumeStepId, søknadsdata, persistedFormValues: existingPersistedFormValues } = state;

        // Hent live verdier fra alle monterte steg (uavhengig av resumeStepId i storen)
        const allLiveValues = getAllLiveFormValues();

        // Bygg persistedFormValues: unmount-lagrede verdier + live verdier for monterte steg
        const persistedFormValues: Record<string, Record<string, unknown>> = {
            ...existingPersistedFormValues,
            ...draftFormValues,
            ...allLiveValues,
        };

        // Oppdater storen umiddelbart så back→forward-navigasjon får riktige defaultValues
        state.setPersistedFormValues(persistedFormValues);

        const stepIdForBlob = currentStepId ?? resumeStepId ?? Object.keys(allLiveValues)[0];
        if (!stepIdForBlob) return;

        if (currentStepId && currentStepId !== resumeStepId) {
            state.setResumeStepId(currentStepId);
        }

        await lagreMellomlagring({ versjon, resumeStepId: stepIdForBlob, søknadsdata, persistedFormValues });
    }, [store, currentStepId, versjon, lagreMellomlagring, draftFormValues, getAllLiveFormValues]);

    return { lagre };
}
