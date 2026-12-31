import { type DefaultValues, type FieldValues, useForm, type UseFormProps } from 'react-hook-form';

import { useSaveSøknadFormValues } from './useSaveSøknadFormValues';
import { useStepData } from './useStepData';

interface Options<TCommitted, TFormValues extends FieldValues> {
    stepId: string;
    toFormValues: (data: TCommitted | undefined) => DefaultValues<TFormValues>;
    toSøknadsdata: (values: TFormValues) => TCommitted | undefined;
    /** Draft er rå skjemaverdier fra sist brukeren var på steget.
     * fromDraft tilpasser skjemaverdier fra økta eller mellomlagringen før de brukes som startverdier.
     */
    fromDraft?: (draft: Partial<TFormValues>) => DefaultValues<TFormValues>;
    formOptions?: Omit<UseFormProps<TFormValues>, 'defaultValues'>;
}

/** Standardoppsett for et steg: startverdier fra utkast eller lagrede søknadsdata, mellomlagring av utkast og commit ved submit. */
export const useSøknadStepForm = <TCommitted, TFormValues extends FieldValues>({
    stepId,
    toFormValues,
    toSøknadsdata,
    fromDraft,
    formOptions,
}: Options<TCommitted, TFormValues>) => {
    const { lagretData, draftFormValues, commit } = useStepData<TCommitted, TFormValues>(stepId);
    const draftValues = draftFormValues && fromDraft ? fromDraft(draftFormValues) : draftFormValues;
    const defaultValues = (draftValues ?? toFormValues(lagretData)) as Partial<TFormValues>;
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
