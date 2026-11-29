import { useAppIntl } from '@app/i18n';
import { BostedSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { createSifFormComponents, useSifValidate, YesOrNo } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm } from '@sif/soknad-app';
import { FormLayout } from '@sif/soknad-ui/components';
import { getYesOrNoValidator } from '@sif/validation';

import { toBostedFormValues, toBostedSøknadsdata } from './bostedStegUtils';
import { BostedFormFields, BostedFormValues } from './types';

const { YesOrNoQuestion } = createSifFormComponents<BostedFormValues>();

const stepId = SøknadStepId.BOSTED;

export const BostedForm = () => {
    const { validateField } = useSifValidate('bostedForm');
    const { text } = useAppIntl();

    const { methods, onSubmit } = useSøknadStepForm<BostedSøknadsdata, BostedFormValues>({
        stepId,
        toFormValues: toBostedFormValues,
        toSøknadsdata: toBostedSøknadsdata,
    });

    const erBosattITrondheim = methods.watch(BostedFormFields.erBosattITrondheim);

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit} isPending={false}>
                <FormLayout.Content>
                    <FormLayout.Questions>
                        <YesOrNoQuestion
                            name={BostedFormFields.erBosattITrondheim}
                            legend={text('bostedSteg.spørsmål.erBosattITrondheim')}
                            validate={validateField(BostedFormFields.erBosattITrondheim, getYesOrNoValidator())}
                        />
                        {erBosattITrondheim === YesOrNo.YES && (
                            <YesOrNoQuestion
                                name={BostedFormFields.borUtenforTrondheim}
                                legend={text('bostedSteg.spørsmål.borUtenforTrondheim')}
                                validate={validateField(BostedFormFields.borUtenforTrondheim, getYesOrNoValidator())}
                            />
                        )}
                    </FormLayout.Questions>
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
