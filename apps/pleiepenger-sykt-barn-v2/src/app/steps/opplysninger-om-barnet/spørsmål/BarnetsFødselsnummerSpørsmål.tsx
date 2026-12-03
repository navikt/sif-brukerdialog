import { useAppContext } from '@app/context/AppContext';
import { AppText, useAppIntl } from '@app/i18n';
import { isDevMode } from '@sif/env';
import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui';
import { getFødselsnummerValidator } from '@sif/validation';

import { OmBarnetFormValues } from '../types';

const { TextField, Checkbox } = createSifFormComponents<OmBarnetFormValues>();

export const BarnetsFødselsnummerSpørsmål = ({ disabled }: { disabled?: boolean }) => {
    const { søker } = useAppContext();
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('omBarnetForm');

    return (
        <>
            <TextField
                name="barnetsFødselsnummer"
                label={text('steg.omBarnet.fnr.spm')}
                type="tel"
                inputMode="numeric"
                width="xl"
                maxLength={11}
                disabled={disabled}
                validate={
                    disabled
                        ? undefined
                        : validateField(
                              'barnetsFødselsnummer',
                              getFødselsnummerValidator({
                                  required: true,
                                  allowHnr: isDevMode(),
                                  disallowedValues: [søker.fødselsnummer],
                              }),
                          )
                }
            />
            <FormLayout.QuestionBleedTop>
                <Checkbox name="barnetHarIkkeFnr">
                    <AppText id="steg.omBarnet.fnr.barnHarIkkeFnr" />
                </Checkbox>
            </FormLayout.QuestionBleedTop>
        </>
    );
};
