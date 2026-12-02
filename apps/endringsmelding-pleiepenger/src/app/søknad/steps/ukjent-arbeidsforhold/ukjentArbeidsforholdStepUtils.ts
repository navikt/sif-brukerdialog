import { Arbeidsforhold, ArbeidsgiverMedAnsettelseperioder, UkjentArbeidsforholdSøknadsdata } from '@app/types';
import { getNumberFromNumberInputValue, IntlErrorObject, YesOrNo } from '@navikt/sif-common-formik-ds';
import { decimalDurationToDuration, Duration, ensureDuration } from '@navikt/sif-common-utils';
import { getTimeValidator, getYesOrNoValidator } from '@sif/validation';

import {
    UkjentArbeidsforholdArbeidsgiverFormValues,
    UkjentArbeidsforholdArbeidsgiverMap,
    UkjentArbeidsforholdFormValues,
    UkjentArbeidsgiverFormField,
} from './UkjentArbeidsforholdForm';

const arbeidsforholdSøknadsdataToFormValues = (
    arbeidsforhold: Arbeidsforhold,
): UkjentArbeidsforholdArbeidsgiverFormValues => {
    return arbeidsforhold.erAnsatt
        ? {
              erAnsatt: YesOrNo.YES,
              timerPerUke: {
                  hours: arbeidsforhold.normalarbeidstid.timerPerUke.hours,
                  minutes: arbeidsforhold.normalarbeidstid.timerPerUke.minutes,
              },
          }
        : {
              erAnsatt: YesOrNo.NO,
              timerPerUke: '',
          };
};

const ukjentArbeidsgiverFormValuesToSøknadsdata = (
    formValues: UkjentArbeidsforholdArbeidsgiverFormValues,
    arbeidsgiver?: ArbeidsgiverMedAnsettelseperioder,
): Arbeidsforhold | undefined => {
    if (!arbeidsgiver) {
        return undefined;
    }
    const erAnsatt = formValues.erAnsatt === YesOrNo.YES;
    const timerPerUke = getTimerPerUkeDuration(formValues.timerPerUke);

    if (erAnsatt && timerPerUke) {
        return {
            erAnsatt,
            arbeidsgiverKey: arbeidsgiver.key,
            normalarbeidstid: {
                timerPerUke,
            },
        };
    }
    if (!erAnsatt) {
        return {
            erAnsatt,
            arbeidsgiverKey: arbeidsgiver.key,
        };
    }
    return undefined;
};

const getTimerPerUkeDuration = (
    value: UkjentArbeidsforholdArbeidsgiverFormValues['timerPerUke'],
): Duration | undefined => {
    if (typeof value === 'string') {
        const decimalDuration = getNumberFromNumberInputValue(value);
        return decimalDuration === undefined ? undefined : decimalDurationToDuration(decimalDuration);
    }
    return value ? ensureDuration(value) : undefined;
};

export const getUkjentArbeidsforholdStepInitialValues = (
    ukjentArbeidsforholdSøknadsdata: UkjentArbeidsforholdSøknadsdata | undefined,
    formValues: UkjentArbeidsforholdFormValues | undefined,
    arbeidsgivereIkkeISak: ArbeidsgiverMedAnsettelseperioder[],
): UkjentArbeidsforholdFormValues => {
    if (formValues) {
        const arbeidsforhold: UkjentArbeidsforholdArbeidsgiverMap = {};
        Object.keys(formValues.arbeidsforhold).forEach((key) => {
            const value = formValues.arbeidsforhold[key];
            arbeidsforhold[key] = {
                ...value,
                timerPerUke:
                    typeof value.timerPerUke === 'string'
                        ? getTimerPerUkeDuration(value.timerPerUke)
                        : value.timerPerUke,
            };
        });
        return { arbeidsforhold };
    }
    const arbeidsforhold: UkjentArbeidsforholdArbeidsgiverMap = {};
    if (ukjentArbeidsforholdSøknadsdata === undefined) {
        arbeidsgivereIkkeISak.forEach((a) => {
            arbeidsforhold[a.key] = {
                erAnsatt: YesOrNo.UNANSWERED,
                timerPerUke: '',
            };
        });
    } else {
        (ukjentArbeidsforholdSøknadsdata.arbeidsforhold || []).forEach((a) => {
            arbeidsforhold[a.arbeidsgiverKey] = arbeidsforholdSøknadsdataToFormValues(a);
        });
    }
    return {
        arbeidsforhold,
    };
};

export const getUkjentArbeidsforholdSøknadsdataFromFormValues = (
    values: UkjentArbeidsforholdFormValues,
    arbeidsgivere: ArbeidsgiverMedAnsettelseperioder[],
): UkjentArbeidsforholdSøknadsdata => {
    const arbeidsforhold: Arbeidsforhold[] = [];
    Object.keys(values.arbeidsforhold).forEach((key) => {
        const arbeidsgiver = arbeidsgivere.find((a) => a.key === key);
        const data = ukjentArbeidsgiverFormValuesToSøknadsdata(values.arbeidsforhold[key], arbeidsgiver);
        if (data) {
            arbeidsforhold.push(data);
        }
    });
    return { arbeidsforhold };
};

export const getErAnsattValidator =
    (arbeidsgiverNavn: string) =>
    (value: any): IntlErrorObject | undefined => {
        const error = getYesOrNoValidator()(value);
        if (error) {
            return {
                key: `ukjentArbeidsforhold.validation.${UkjentArbeidsgiverFormField.erAnsatt}.${error}`,
                keepKeyUnaltered: true,
                values: {
                    navn: arbeidsgiverNavn,
                },
            };
        }
        return undefined;
    };

export const getTimerPerUkeValidator = (arbeidsgiverNavn: string) => (value) => {
    const error = getTimeValidator({
        required: true,
        max: { hours: 100, minutes: 0 },
    })(value);
    return error
        ? {
              key: `ukjentArbeidsforhold.validation.${UkjentArbeidsgiverFormField.timerPerUke}.${error}`,
              keepKeyUnaltered: true,
              values: {
                  minTimer: 0,
                  maksTimer: 100,
                  navn: arbeidsgiverNavn,
              },
          }
        : undefined;
};
