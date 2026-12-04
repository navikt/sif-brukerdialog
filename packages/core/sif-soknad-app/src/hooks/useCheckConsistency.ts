import { useMemo } from 'react';

import { checkConsistencyForSteps } from '../consistency/checkConsistencyForSteps';
import { useSøknadStepFormContext } from '../consistency/SøknadStepFormContext';
import { useSøknadAppContext } from '../context/SøknadAppContext';

/**
 * Sjekker om noen av de foregående stegene har ulagrede endringer.
 * Returnerer stepId for første inkonsistente steg, eller undefined.
 *
 * Returnerer alltid undefined hvis appen ikke har satt `formValuesToSøknadsdata`
 * på SøknadProvider (consistency-sjekk er opt-in).
 */
export function useCheckConsistency(currentStepId: string): string | undefined {
    const { store, formValuesToSøknadsdata } = useSøknadAppContext();
    const { draftFormValues } = useSøknadStepFormContext();
    const søknadsdata = store((s) => s.søknadsdata);
    const includedSteps = store((s) => s.includedSteps);

    return useMemo(() => {
        if (!formValuesToSøknadsdata) return undefined;

        // Steg som ikke er inkludert, har ingen søknadsdata å sammenligne mot
        return checkConsistencyForSteps({
            currentStepId,
            stepOrder: includedSteps.map((s) => s.stepId),
            formValues: draftFormValues,
            getSøknadsdataForStep: (stepId) => søknadsdata[stepId] as Record<string, unknown> | undefined,
            formValuesToSøknadsdata,
        });
    }, [currentStepId, includedSteps, draftFormValues, søknadsdata, formValuesToSøknadsdata]);
}
