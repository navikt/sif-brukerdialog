import { SøknadStepId } from '@app/types/SoknadStepId';
import { SøknadStep, SøknadStepForm } from '@sif/soknad-app';
import { FormLayout } from '@sif/soknad-ui/components';
import { useForm } from 'react-hook-form';

type OppsummeringFormValues = Record<string, never>;

export const OppsummeringSteg = () => {
    const methods = useForm<OppsummeringFormValues>();

    return (
        <SøknadStep stepId={SøknadStepId.OPPSUMMERING}>
            <SøknadStepForm
                stepId={SøknadStepId.OPPSUMMERING}
                methods={methods}
                onSubmit={() => undefined}
                isFinalSubmit={true}
                submitDisabled={true}>
                <FormLayout.Summary>{null}</FormLayout.Summary>
            </SøknadStepForm>
        </SøknadStep>
    );
};
