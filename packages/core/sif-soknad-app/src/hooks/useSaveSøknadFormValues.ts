import { useCallback, useEffect, useRef } from 'react';

import { StepFormValuesRecord, useSøknadStepFormContext } from '../consistency/SøknadStepFormContext';

/**
 * Lagrer skjemaverdier til SøknadStepFormContext ved unmount.
 * Fanger opp endringer når bruker navigerer bort fra steget uten å submitte
 * (f.eks. via browser back/forward).
 *
 * Hopper over lagring hvis steget er markert med `markSkipNextUnmountSaveForStep`
 * (settes automatisk av useStepData.commit).
 *
 * @example
 * ```tsx
 * const methods = useForm<MyFormValues>(...);
 * useSaveSøknadFormValues(stepId, methods.getValues as () => Record<string, unknown>);
 * ```
 */
export const useSaveSøknadFormValues = (stepId: string, getValues: () => unknown) => {
    const { setFormValuesForStep, shouldSaveOnUnmountForStep, registerGetValuesForStep, unregisterGetValuesForStep } =
        useSøknadStepFormContext();
    const getValuesRef = useRef(getValues);

    useEffect(() => {
        getValuesRef.current = getValues;
    });

    // React Hook Form kan endre nøstede verdier når feltene avregistreres.
    const copyFormValues = useCallback(() => structuredClone(getValuesRef.current() as StepFormValuesRecord), []);

    // Registrer live getter slik at useMellomlagring kan hente verdier mens komponenten er montert
    useEffect(() => {
        registerGetValuesForStep(stepId, copyFormValues);
        return () => {
            unregisterGetValuesForStep(stepId);
        };
    }, [stepId, copyFormValues, registerGetValuesForStep, unregisterGetValuesForStep]);

    useEffect(() => {
        return () => {
            if (!shouldSaveOnUnmountForStep(stepId)) {
                return;
            }
            setFormValuesForStep(stepId, copyFormValues());
        };
    }, [stepId, copyFormValues, setFormValuesForStep, shouldSaveOnUnmountForStep]);
};
