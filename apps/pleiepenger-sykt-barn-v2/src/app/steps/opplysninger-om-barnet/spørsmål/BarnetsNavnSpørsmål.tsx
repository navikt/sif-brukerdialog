import { useAppIntl } from '@app/i18n';
import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import { getStringValidator } from '@sif/validation';

import { OmBarnetFormValues } from '../types';

const { TextField } = createSifFormComponents<OmBarnetFormValues>();

export const BarnetsNavnSpørsmål = () => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('omBarnetForm');

    return (
        <TextField
            name="barnetsNavn"
            label={text('steg.omBarnet.navn')}
            width="xl"
            validate={validateField('barnetsNavn', getStringValidator({ required: true, maxLength: 50 }), {
                maks: 50,
            })}
        />
    );
};
