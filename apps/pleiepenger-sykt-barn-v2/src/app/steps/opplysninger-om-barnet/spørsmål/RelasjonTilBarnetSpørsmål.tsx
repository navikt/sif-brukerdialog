import { useAppIntl } from '@app/i18n';
import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import { getRequiredFieldValidator } from '@sif/validation';

import { OmBarnetFormValues } from '../types';

const { RadioGroup } = createSifFormComponents<OmBarnetFormValues>();

export const RelasjonTilBarnetSpørsmål = () => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('omBarnetForm');

    return (
        <RadioGroup
            name="relasjonTilBarnet"
            legend={text('steg.omBarnet.relasjon.spm')}
            radios={(['MOR', 'FAR', 'MEDMOR', 'FOSTERFORELDER', 'ANNET'] as const).map((value) => ({
                value,
                label: text(`barnRelasjon.${value}`),
            }))}
            validate={validateField('relasjonTilBarnet', getRequiredFieldValidator())}
        />
    );
};
