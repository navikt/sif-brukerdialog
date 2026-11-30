import { type DefaultValues, type FieldValues, useForm, type UseFormProps } from 'react-hook-form';

import { useSaveSøknadFormValues } from './useSaveSøknadFormValues';
import { useStepData } from './useStepData';

interface Options<TCommitted, TFormValues extends FieldValues> {
    stepId: string;
    toFormValues: (data: TCommitted | undefined) => DefaultValues<TFormValues>;
    toSøknadsdata: (values: TFormValues) => TCommitted | undefined;
    formOptions?: Omit<UseFormProps<TFormValues>, 'defaultValues'>;
}

/** Standardoppsett for et steg. Steg med spesiell håndtering av utkast bruker useStepData og useForm direkte. */
export const useSøknadStepForm = <TCommitted, TFormValues extends FieldValues>({
    stepId,
    toFormValues,
    toSøknadsdata,
    formOptions,
}: Options<TCommitted, TFormValues>) => {
    const { lagretData, draftFormValues, commit } = useStepData<TCommitted, TFormValues>(stepId);
    const defaultValues = (draftFormValues ?? toFormValues(lagretData)) as Partial<TFormValues>;
    const methods = useForm<TFormValues>({
        ...formOptions,
        defaultValues: defaultValues as DefaultValues<TFormValues>,
    });
    useSaveSøknadFormValues(stepId, methods.getValues);

    const onSubmit = (values: TFormValues) => {
        const data = toSøknadsdata(values);
        if (data === undefined) {
            throw new Error(`Søknadsdata mangler etter validering av steg ${stepId}`);
        }
        return commit(data);
    };

    return { defaultValues, methods, onSubmit };
};
