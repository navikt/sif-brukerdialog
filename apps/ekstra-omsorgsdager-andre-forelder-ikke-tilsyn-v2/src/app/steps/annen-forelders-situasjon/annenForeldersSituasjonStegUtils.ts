import { AnnenForelderSituasjon, type AnnenForelderSituasjonSøknadsdata } from '@app/types/Soknadsdata';
import { datePickerUtils, YesOrNo } from '@sif/rhf';
import { getStringValidator } from '@sif/validation';

import type { AnnenForeldersSituasjonFormValues } from './types';

export const situasjonBeskrivelseValidator = getStringValidator({
    required: true,
    minLength: 5,
    maxLength: 1000,
    disallowInvalidBackendCharacters: true,
});

const kreverBeskrivelse = (situasjon: AnnenForelderSituasjon): boolean =>
    situasjon === AnnenForelderSituasjon.SYKDOM || situasjon === AnnenForelderSituasjon.ANNET;

const kanHaUkjentSluttdato = (situasjon: AnnenForelderSituasjon): boolean =>
    situasjon !== AnnenForelderSituasjon.FENGSEL && situasjon !== AnnenForelderSituasjon.UTØVER_VERNEPLIKT;

export const toAnnenForeldersSituasjonFormValues = (
    søknadsdata: AnnenForelderSituasjonSøknadsdata | undefined,
): Partial<AnnenForeldersSituasjonFormValues> => {
    if (!søknadsdata) {
        return {};
    }

    const felles = {
        situasjon: søknadsdata.situasjon,
        periodeFom: søknadsdata.periodeFraOgMed,
    };
    if ('periodeTilOgMed' in søknadsdata) {
        return {
            ...felles,
            ...('situasjonBeskrivelse' in søknadsdata
                ? { situasjonBeskrivelse: søknadsdata.situasjonBeskrivelse }
                : {}),
            periodeTom: søknadsdata.periodeTilOgMed,
            vetIkkeTom: false,
        };
    }

    return {
        ...felles,
        ...('situasjonBeskrivelse' in søknadsdata ? { situasjonBeskrivelse: søknadsdata.situasjonBeskrivelse } : {}),
        vetIkkeTom: true,
        periodeMerEnn6Maneder: søknadsdata.periodeOver6Måneder ? YesOrNo.YES : YesOrNo.NO,
    };
};

export const toAnnenForeldersSituasjonSøknadsdata = (
    values: AnnenForeldersSituasjonFormValues,
): AnnenForelderSituasjonSøknadsdata | undefined => {
    const { situasjon, vetIkkeTom, situasjonBeskrivelse, periodeMerEnn6Maneder } = values;
    const periodeFraOgMed = datePickerUtils.parseDatePickerValueToISODate(values.periodeFom);
    const periodeTilOgMed = datePickerUtils.parseDatePickerValueToISODate(values.periodeTom);

    if (!situasjon || !periodeFraOgMed) {
        return undefined;
    }
    const situasjonKreverBeskrivelse =
        situasjon === AnnenForelderSituasjon.SYKDOM || situasjon === AnnenForelderSituasjon.ANNET;
    if (situasjonKreverBeskrivelse && !situasjonBeskrivelse) {
        return undefined;
    }

    if (vetIkkeTom) {
        if (periodeMerEnn6Maneder === undefined || periodeMerEnn6Maneder === YesOrNo.UNANSWERED) {
            return undefined;
        }
        switch (situasjon) {
            case AnnenForelderSituasjon.SYKDOM:
            case AnnenForelderSituasjon.ANNET:
                return {
                    situasjon,
                    situasjonBeskrivelse: situasjonBeskrivelse!,
                    periodeFraOgMed,
                    periodeOver6Måneder: periodeMerEnn6Maneder === YesOrNo.YES,
                };
            case AnnenForelderSituasjon.INNLAGT_I_HELSEINSTITUSJON:
                return {
                    situasjon,
                    periodeFraOgMed,
                    periodeOver6Måneder: periodeMerEnn6Maneder === YesOrNo.YES,
                };
            case AnnenForelderSituasjon.FENGSEL:
            case AnnenForelderSituasjon.UTØVER_VERNEPLIKT:
                return undefined;
        }
    }
    if (!periodeTilOgMed) {
        return undefined;
    }
    switch (situasjon) {
        case AnnenForelderSituasjon.SYKDOM:
        case AnnenForelderSituasjon.ANNET:
            return {
                situasjon,
                situasjonBeskrivelse: situasjonBeskrivelse!,
                periodeFraOgMed,
                periodeTilOgMed,
            };
        case AnnenForelderSituasjon.INNLAGT_I_HELSEINSTITUSJON:
            return {
                situasjon,
                periodeFraOgMed,
                periodeTilOgMed,
            };
        case AnnenForelderSituasjon.FENGSEL:
            return {
                situasjon,
                periodeFraOgMed,
                periodeTilOgMed,
            };
        case AnnenForelderSituasjon.UTØVER_VERNEPLIKT:
            return {
                situasjon,
                periodeFraOgMed,
                periodeTilOgMed,
            };
    }
};

const parseIsoDate = (value: string) => {
    const [year, month, day] = value.split('-').map(Number);
    return year && month && day ? { year, month, day } : undefined;
};

const daysInMonth = (year: number, month: number): number => {
    const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    return [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
};

const toComparableIsoDate = ({ year, month, day }: { year: number; month: number; day: number }) =>
    `${year.toString().padStart(4, '0')}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;

const addSixMonths = ({ year, month, day }: { year: number; month: number; day: number }) => {
    const monthIndex = month - 1 + 6;
    const newYear = year + Math.floor(monthIndex / 12);
    const newMonth = (monthIndex % 12) + 1;
    return {
        year: newYear,
        month: newMonth,
        day: Math.min(day, daysInMonth(newYear, newMonth)),
    };
};

const addOneDay = ({ year, month, day }: { year: number; month: number; day: number }) => {
    if (day < daysInMonth(year, month)) {
        return { year, month, day: day + 1 };
    }
    if (month < 12) {
        return { year, month: month + 1, day: 1 };
    }
    return { year: year + 1, month: 1, day: 1 };
};

export const erPeriodeKortereEnn6Maneder = (periodeFom: string, periodeTom: string): boolean => {
    const fraOgMed = datePickerUtils.parseDatePickerValueToISODate(periodeFom);
    const tilOgMed = datePickerUtils.parseDatePickerValueToISODate(periodeTom);
    if (!fraOgMed || !tilOgMed) {
        return false;
    }

    const fra = parseIsoDate(fraOgMed);
    const til = parseIsoDate(tilOgMed);
    if (!fra || !til) {
        return false;
    }

    return toComparableIsoDate(addOneDay(til)) < toComparableIsoDate(addSixMonths(fra));
};

export { kanHaUkjentSluttdato, kreverBeskrivelse };
