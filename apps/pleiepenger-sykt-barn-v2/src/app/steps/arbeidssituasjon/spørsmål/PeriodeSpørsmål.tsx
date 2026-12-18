import { useAppIntl } from '@app/i18n';
import { useSifValidate, YesOrNo } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui/components';
import { ISODate, ISODateToDate } from '@sif/utils';
import { getRequiredFieldValidator } from '@sif/validation';

import { Datepicker, YesOrNoQuestion } from '../arbeidssituasjonFormComponents';
import { getStønadsdatoValidator, validateSlutterUnderveis } from '../arbeidssituasjonValidation';

export const PeriodeSpørsmål = ({
    prefix,
    fraOgMed,
    tilOgMed,
    values,
    starterLabel,
    slutterLabel,
}: {
    prefix: 'omsorgsstønad' | 'fosterhjemsgodtgjørelse';
    fraOgMed: ISODate;
    tilOgMed: ISODate;
    values: { starterUndeveis?: YesOrNo; slutterUnderveis?: YesOrNo; startdato?: ISODate; sluttdato?: ISODate };
    starterLabel: string;
    slutterLabel: string;
}) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');

    return (
        <FormLayout.Questions>
            <YesOrNoQuestion
                name={`${prefix}.starterUndeveis`}
                legend={starterLabel}
                validate={validateField(`${prefix}.starterUndeveis`, getRequiredFieldValidator())}
            />
            {values.starterUndeveis === YesOrNo.YES && (
                <Datepicker
                    name={`${prefix}.startdato`}
                    label={text(`steg.arbeidssituasjon.${prefix}.starterUndeveis.startdato`)}
                    minDate={fraOgMed}
                    maxDate={tilOgMed}
                    defaultMonth={ISODateToDate(tilOgMed)}
                    validate={validateField(
                        `${prefix}.startdato`,
                        getStønadsdatoValidator(
                            fraOgMed,
                            tilOgMed,
                            'startdato',
                            values.slutterUnderveis === YesOrNo.YES ? values.sluttdato : undefined,
                        ),
                    )}
                />
            )}
            <YesOrNoQuestion
                name={`${prefix}.slutterUnderveis`}
                legend={slutterLabel}
                validate={validateField(`${prefix}.slutterUnderveis`, (value) =>
                    validateSlutterUnderveis(value, values.starterUndeveis),
                )}
            />
            {values.slutterUnderveis === YesOrNo.YES && (
                <Datepicker
                    name={`${prefix}.sluttdato`}
                    label={text(`steg.arbeidssituasjon.${prefix}.starterUndeveis.sluttdato`)}
                    minDate={fraOgMed}
                    maxDate={tilOgMed}
                    defaultMonth={ISODateToDate(tilOgMed)}
                    validate={validateField(
                        `${prefix}.sluttdato`,
                        getStønadsdatoValidator(
                            fraOgMed,
                            tilOgMed,
                            'sluttdato',
                            values.starterUndeveis === YesOrNo.YES ? values.startdato : undefined,
                        ),
                    )}
                />
            )}
        </FormLayout.Questions>
    );
};
