import { PlaceholderSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { SøknadStep, SøknadStepForm, StepFormValues, useSøknadStepForm } from '@sif/soknad-app';
import { FormLayout } from '@sif/soknad-ui/components';

type PlaceholderFormValues = StepFormValues;

interface Props {
    stepId: Exclude<SøknadStepId, SøknadStepId.OPPSUMMERING>;
}

export const PlaceholderSteg = ({ stepId }: Props) => {
    const { methods, onSubmit } = useSøknadStepForm<PlaceholderSøknadsdata, PlaceholderFormValues>({
        stepId,
        toFormValues: () => ({}),
        toSøknadsdata: () => ({}),
    });

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit}>
                <FormLayout.Content>{null}</FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
