import { useAppContext } from '@app/context/AppContext';
import { useAppIntl } from '@app/i18n';
import type { OmAnnenForelderSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { List } from '@navikt/ds-react';
import { isDevMode } from '@sif/env';
import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm } from '@sif/soknad-app';
import { FormLayout } from '@sif/soknad-ui/components';
import { getFødselsnummerValidator } from '@sif/validation';

import {
    annenForelderNavnValidator,
    toOmAnnenForelderFormValues,
    toOmAnnenForelderSøknadsdata,
} from './omAnnenForelderStegUtils';
import type { OmAnnenForelderFormValues } from './types';

const { TextField } = createSifFormComponents<OmAnnenForelderFormValues>();
const stepId = SøknadStepId.OM_ANNEN_FORELDER;

export const OmAnnenForelderSteg = () => {
    const { søker } = useAppContext();
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('omAnnenForelderForm');
    const { methods, onSubmit } = useSøknadStepForm<OmAnnenForelderSøknadsdata, OmAnnenForelderFormValues>({
        stepId,
        toFormValues: toOmAnnenForelderFormValues,
        toSøknadsdata: toOmAnnenForelderSøknadsdata,
    });

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit}>
                <FormLayout.Content>
                    <FormLayout.Guide>
                        {text('omAnnenForelderSteg.guide')}
                        <List>
                            <List.Item>{text('omAnnenForelderSteg.guide.liste.1')}</List.Item>
                            <List.Item>{text('omAnnenForelderSteg.guide.liste.2')}</List.Item>
                        </List>
                    </FormLayout.Guide>
                    <FormLayout.Questions>
                        <TextField
                            name="fnr"
                            label={text('omAnnenForelderSteg.fnr.label')}
                            inputMode="numeric"
                            maxLength={11}
                            width="s"
                            validate={validateField(
                                'fnr',
                                getFødselsnummerValidator({
                                    required: true,
                                    allowHnr: isDevMode(),
                                    disallowedValues: [søker.fødselsnummer],
                                }),
                            )}
                        />
                        <TextField
                            name="navn"
                            label={text('omAnnenForelderSteg.navn.label')}
                            width="m"
                            maxLength={50}
                            validate={validateField('navn', annenForelderNavnValidator, (errorCode) => {
                                if (errorCode === 'stringIsTooShort') {
                                    return { min: 2 };
                                }
                                if (errorCode === 'stringIsTooLong') {
                                    return { maks: 50 };
                                }
                            })}
                        />
                    </FormLayout.Questions>
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
