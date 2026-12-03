import type { UtvidetUtenlandsopphold } from '@app/types/TidsromSoknadsdata';
import type { Ferieuttak } from '@sif/soknad-forms';
import {
    DateRange,
    dateRangesCollide,
    dateRangesExceedsRange,
    getDate1YearFromNow,
    getDate3YearsAgo,
    getFirstOfTwoDates,
    getISOWeekdayFromISODate,
    getLastOfTwoDates,
    ISODate,
} from '@sif/utils';

const addOneYear = (date: ISODate): ISODate => {
    const [year, month, day] = date.split('-').map(Number);
    const nextYear = year + 1;
    const isLeapYear = nextYear % 4 === 0 && (nextYear % 100 !== 0 || nextYear % 400 === 0);
    const daysInMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return `${nextYear}-${String(month).padStart(2, '0')}-${String(Math.min(day, daysInMonth[month - 1])).padStart(
        2,
        '0',
    )}` as ISODate;
};

const addOneDay = (date: string): string => {
    let [year, month, day] = date.split('-').map(Number);
    const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const daysInMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    day += 1;
    if (day > daysInMonth[month - 1]) {
        day = 1;
        month += 1;
        if (month > 12) {
            month = 1;
            year += 1;
        }
    }
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

export const getPeriodeMinDato = (fødselsdato?: ISODate): ISODate =>
    fødselsdato ? getLastOfTwoDates(getDate3YearsAgo(), fødselsdato) : getDate3YearsAgo();

export const getPeriodeMaksDato = (fraOgMed?: ISODate): ISODate => {
    if (!fraOgMed) {
        return getDate1YearFromNow();
    }
    return getFirstOfTwoDates(addOneYear(fraOgMed), getDate1YearFromNow());
};

export const søkerKunHelgedager = (fraOgMed?: ISODate, tilOgMed?: ISODate): boolean => {
    if (!fraOgMed || !tilOgMed || fraOgMed > tilOgMed) {
        return false;
    }
    if (fraOgMed === tilOgMed) {
        return getISOWeekdayFromISODate(fraOgMed as ISODate) > 5;
    }
    const fraUkedag = getISOWeekdayFromISODate(fraOgMed as ISODate);
    const tilUkedag = getISOWeekdayFromISODate(tilOgMed as ISODate);
    return fraUkedag === 6 && tilUkedag === 7 && addOneDay(fraOgMed) === tilOgMed;
};

export const validateUtenlandsoppholdIPerioden = (
    periode: DateRange,
    utenlandsopphold: UtvidetUtenlandsopphold[],
): string | undefined => {
    if (utenlandsopphold.length === 0) {
        return 'utenlandsopphold_ikke_registrert';
    }
    const dateRanges = utenlandsopphold.map(({ fom, tom }) => ({ from: fom, to: tom }));
    if (dateRangesCollide(dateRanges, true)) {
        return 'utenlandsopphold_overlapper';
    }
    if (dateRangesExceedsRange(dateRanges, periode)) {
        return 'utenlandsopphold_utenfor_periode';
    }
    if (dateRangesCollide(dateRanges, false)) {
        return 'utenlandsopphold_overlapper_samme_start_slutt';
    }
    return undefined;
};

export const validateFerieuttakIPerioden = (periode: DateRange, ferieuttak: Ferieuttak[]): string | undefined => {
    if (ferieuttak.length === 0) {
        return 'ferieuttak_ikke_registrert';
    }
    const dateRanges = ferieuttak.map(({ from, to }) => ({ from, to }));
    if (dateRangesCollide(dateRanges)) {
        return 'ferieuttak_overlapper';
    }
    if (dateRangesExceedsRange(dateRanges, periode)) {
        return 'ferieuttak_utenfor_periode';
    }
    return undefined;
};
