import { useAppIntl } from '@app/i18n';
import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import { dateToISODate, getDagensDatoIOslo } from '@sif/utils';
import { getISODateValidator } from '@sif/validation';

import { OmBarnetFormValues } from '../types';

const { Datepicker } = createSifFormComponents<OmBarnetFormValues>();

export const BarnetsFødselsdatoSpørsmål = () => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('omBarnetForm');
    const today = getDagensDatoIOslo();

    return (
        <Datepicker
            name="barnetsFødselsdato"
            label={text('steg.omBarnet.fødselsdato')}
            minDate={dateToISODate(`${Number(today.slice(0, 4)) - 18}-01-01`)}
            maxDate={today}
            dropdownCaption
            validate={validateField('barnetsFødselsdato', (value) =>
                getISODateValidator({ required: true, max: getDagensDatoIOslo() })(value),
            )}
        />
    );
};
