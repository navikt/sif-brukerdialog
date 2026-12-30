import { datePickerUtils, InputTime, YesOrNo } from '@sif/rhf';
import { Virksomhet } from '@sif/soknad-forms';
import { Duration, durationToDecimalDuration, getNumberDurationOrUndefined, ISODate } from '@sif/utils';
import { getISODateValidator, getRequiredFieldValidator, getTimeValidator, ValidateTimeError } from '@sif/validation';

import { getStartdatoForNySomFrilanser } from './arbeidssituasjonStegUtils';

const { parseDatePickerValueToISODate } = datePickerUtils;

export const MAKS_TIMER_PER_UKE = 99;
export const MIN_MINUTTER_NORMALARBEIDSTID = 1;
export const MIN_TIMER_OMSORGSSTØNAD = 1;

export const validateNormalarbeidstid = (value: InputTime | undefined, timerOmsorgsstønad?: Duration) => {
    const error = getTimeValidator({
        required: true,
        min: { hours: 0, minutes: MIN_MINUTTER_NORMALARBEIDSTID },
        max: { hours: MAKS_TIMER_PER_UKE, minutes: 0 },
    })(value);
    if (error) {
        return error;
    }
    const duration = getNumberDurationOrUndefined(value);
    if (duration) {
        const timer = durationToDecimalDuration(duration);
        const omsorgstimer = timerOmsorgsstønad ? durationToDecimalDuration(timerOmsorgsstønad) : 0;
        if (timer !== undefined && omsorgstimer !== undefined && timer + omsorgstimer > MAKS_TIMER_PER_UKE) {
            return `frilansOgOmsorgsstønad.${ValidateTimeError.durationIsTooLong}`;
        }
    }
    return undefined;
};

export const validateOmsorgsstønadTimer = getTimeValidator({
    required: true,
    min: { hours: MIN_TIMER_OMSORGSSTØNAD, minutes: 0 },
    max: { hours: MAKS_TIMER_PER_UKE, minutes: 0 },
});

export const getFrilansStartdatoValidator = (fraOgMed: ISODate, tilOgMed: ISODate) =>
    getISODateValidator({ required: true, min: getStartdatoForNySomFrilanser(fraOgMed), max: tilOgMed });

export const getFrilansSluttdatoValidator =
    (fraOgMed: ISODate, søknadsdato: ISODate, startdato?: ISODate) => (value: string | undefined) => {
        const error = getISODateValidator({
            required: true,
            min: parseDatePickerValueToISODate(startdato),
            max: søknadsdato,
        })(value);
        if (error) {
            return error;
        }
        const dato = parseDatePickerValueToISODate(value);
        return dato && dato < fraOgMed ? 'sluttetFørSøknadsperiode' : undefined;
    };

export const getStønadsdatoValidator =
    (fraOgMed: ISODate, tilOgMed: ISODate, felt: 'startdato' | 'sluttdato', annenDato?: ISODate) =>
    (value: string | undefined) => {
        const error = getISODateValidator({ required: true, min: fraOgMed, max: tilOgMed })(value);
        if (error) {
            return error;
        }
        const dato = parseDatePickerValueToISODate(value);
        const sammenligningsdato = parseDatePickerValueToISODate(annenDato);
        if (dato && sammenligningsdato) {
            if (felt === 'startdato' && dato > sammenligningsdato) {
                return 'startetEtterSluttDato';
            }
            if (felt === 'sluttdato' && dato < sammenligningsdato) {
                return 'sluttetFørStartDato';
            }
        }
        return undefined;
    };

export const validateSlutterUnderveis = (value: YesOrNo | undefined, starterUnderveis?: YesOrNo) =>
    value === YesOrNo.NO && starterUnderveis === YesOrNo.NO
        ? 'starter_slutter_undeveis_nei'
        : getRequiredFieldValidator()(value);

export const getVirksomhetIPeriodeValidator =
    (fraOgMed: ISODate, tilOgMed: ISODate) => (virksomhet: Virksomhet | undefined) => {
        const error = getRequiredFieldValidator()(virksomhet);
        if (error) {
            return error;
        }
        if (virksomhet?.tom && virksomhet.tom < fraOgMed) {
            return 'sluttetFørSøknadsperiode';
        }
        if (virksomhet && virksomhet.fom > tilOgMed) {
            return 'startetEtterSøknadsperiode';
        }
        return undefined;
    };
