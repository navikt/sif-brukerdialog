import { useAppIntl } from '@app/i18n';
import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import { getRequiredFieldValidator } from '@sif/validation';

import { OmBarnetFormValues } from '../types';

const { RadioGroup } = createSifFormComponents<OmBarnetFormValues>();

export const BarnUtenIdentitetsnummerSpørsmål = () => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('omBarnetForm');

    return (
        <RadioGroup
            name="årsakManglerIdentitetsnummer"
            legend={text('steg.omBarnet.årsakManglerIdentitetsnummer.spm')}
            radios={(['NYFØDT', 'BARNET_BOR_I_UTLANDET', 'ANNET'] as const).map((value) => ({
                value,
                label: text(`steg.omBarnet.årsakManglerIdentitetsnummer.${value}`),
            }))}
            validate={validateField('årsakManglerIdentitetsnummer', getRequiredFieldValidator())}
        />
    );
};
