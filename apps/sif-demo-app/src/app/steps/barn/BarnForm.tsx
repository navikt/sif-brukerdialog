import { useAppContext } from '@app/context/AppContext';
import { useAppIntl } from '@app/i18n';
import { BarnSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { useSifValidate } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm } from '@sif/soknad-app';
import { VelgRegistrertBarnPanel } from '@sif/soknad-forms';
import { getRequiredFieldValidator } from '@sif/validation';

import { toBarnFormValues, toBarnSøknadsdata } from './barnStegUtils';
import { BarnFormFields, BarnFormValues } from './types';

const stepId = SøknadStepId.BARN;

export const BarnForm = () => {
    const { validateField } = useSifValidate('barnForm');
    const { text } = useAppIntl();
    const { barn: registrerteBarn } = useAppContext();

    const { methods, onSubmit } = useSøknadStepForm<BarnSøknadsdata, BarnFormValues>({
        stepId,
        toFormValues: toBarnFormValues,
        toSøknadsdata: (data) => {
            const søknadsdata = toBarnSøknadsdata(data);
            if (
                !søknadsdata ||
                !registrerteBarn.some((barn) => barn.aktørId === søknadsdata.barnetSøknadenGjelder)
            ) {
                throw new Error('Barn: mangler valgt registrert barn etter validering');
            }
            return søknadsdata;
        },
    });

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit} isPending={false}>
                <VelgRegistrertBarnPanel<BarnFormValues>
                    name={BarnFormFields.barnetSøknadenGjelder}
                    registrerteBarn={registrerteBarn}
                    label={text('barnSteg.spørsmål.barnetSøknadenGjelder')}
                    validate={validateField(BarnFormFields.barnetSøknadenGjelder, getRequiredFieldValidator())}
                />
            </SøknadStepForm>
        </SøknadStep>
    );
};
