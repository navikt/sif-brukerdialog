import type { UtvidetUtenlandsopphold } from '@app/types/TidsromSoknadsdata';
import type { Ferieuttak } from '@sif/soknad-forms';
import {
    DateRange,
    dateRangesCollide,
    dateRangesExceedsRange,
    dateToISODate,
    getDate1YearFromNow,
    getDate3YearsAgo,
    getFirstOfTwoDates,
    getISOWeekdayFromISODate,
    getLastOfTwoDates,
    ISODate,
    ISODateToDate,
} from '@sif/utils';
import dayjs from 'dayjs';

export const getPeriodeMinDato = (fødselsdato?: ISODate): ISODate =>
    fødselsdato ? getLastOfTwoDates(getDate3YearsAgo(), fødselsdato) : getDate3YearsAgo();

export const getPeriodeMaksDato = (fraOgMed?: ISODate): ISODate => {
    if (!fraOgMed) {
        return getDate1YearFromNow();
    }
    return getFirstOfTwoDates(dateToISODate(dayjs(ISODateToDate(fraOgMed)).add(1, 'year')), getDate1YearFromNow());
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
    return (
        fraUkedag === 6 && tilUkedag === 7 && dayjs(ISODateToDate(tilOgMed)).diff(ISODateToDate(fraOgMed), 'day') === 1
    );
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
