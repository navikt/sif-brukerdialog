import type { MedlemskapSøknadsdata } from '@app/types/MedlemskapSoknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { SøknadStep, SøknadStepForm, useSøknadStepForm } from '@sif/soknad-app';
import { cleanupMedlemskapFormValues, MedlemskapForm, MedlemskapFormValues } from '@sif/soknad-forms';

import { toMedlemskapFormValues, toMedlemskapSøknadsdata } from './medlemskapStegUtils';

const stepId = SøknadStepId.MEDLEMSKAP;

export const MedlemskapSteg = () => {
    const { methods, onSubmit } = useSøknadStepForm<MedlemskapSøknadsdata, MedlemskapFormValues>({
        stepId,
        toFormValues: toMedlemskapFormValues,
        fromDraft: cleanupMedlemskapFormValues,
        toSøknadsdata: toMedlemskapSøknadsdata,
        formOptions: { shouldUnregister: true },
    });

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit}>
                <MedlemskapForm />
            </SøknadStepForm>
        </SøknadStep>
    );
};
