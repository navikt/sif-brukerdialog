import { ArbeidstidEndring, ArbeidstidEnkeltdagMap, Arbeidsuke, DurationMedSekunder } from '@app/types';
import { dateFormatter, DateRange, getDatesInDateRange, ISODate } from '@navikt/sif-common-utils';
import dayjs from 'dayjs';

import { beregnEndretArbeidstidForUke } from './beregnUtils';
import { durationToSeconds } from './durationMedSekunderUtils';

export const sorterArbeidsuker = (a1: Arbeidsuke, a2: Arbeidsuke): number => {
    return dayjs(a1.periode.from).isBefore(a2.periode.from) ? -1 : 1;
};

/** Sammenligner hele minutter slik bruker ser dem; DurationText viser 22:22:48 som 22:22. */
export const erFaktiskArbeidstidEndret = (
    opprinnelig: { faktisk?: DurationMedSekunder; normalt: DurationMedSekunder },
    endretFaktisk: DurationMedSekunder,
): boolean =>
    Math.floor(durationToSeconds(opprinnelig.faktisk ?? opprinnelig.normalt) / 60) !==
    Math.floor(durationToSeconds(endretFaktisk) / 60);

export const erArbeidsukeEndret = (arbeidsuke: Arbeidsuke, endring: ArbeidstidEndring): boolean =>
    erFaktiskArbeidstidEndret(
        { faktisk: arbeidsuke.faktisk?.uke, normalt: arbeidsuke.normalt.uke },
        beregnEndretArbeidstidForUke(endring, arbeidsuke.antallDagerMedArbeidstid),
    );

export const erKortArbeidsuke = (periode: DateRange): boolean => {
    return getDatesInDateRange(periode, true).length < 5;
};

export const getArbeidsukeUkenummer = (uke: Arbeidsuke, medÅrstall?: boolean): string => {
    const day = dayjs(uke.periode.from);
    const ukenummer = `${day.isoWeek()}`;
    return medÅrstall ? `${ukenummer}, ${day.isoWeekYear()}` : ukenummer;
};

export const getDagerTekst = ({ from, to }: DateRange, medDato?: boolean): string => {
    const fra = medDato ? dateFormatter.dayDateMonthYear(from) : dateFormatter.day(from);
    const til = medDato ? dateFormatter.dayDateMonthYear(to) : dateFormatter.day(to);
    if (fra === til) {
        return `${fra}`;
    }
    return `${fra} til ${til}`;
};

export const arbeidsukerHarLikNormaltidPerDag = (arbeidsuker: Arbeidsuke[]): boolean => {
    if (arbeidsuker.length === 0) {
        return true;
    }
    const normaltidPerDagFørsteUke = durationToSeconds(arbeidsuker[0].normalt.dag);
    const harUlikNormalarbeidstid = arbeidsuker.some(
        (arbeidsuke) => durationToSeconds(arbeidsuke.normalt.dag) !== normaltidPerDagFørsteUke,
    );

    return harUlikNormalarbeidstid === false;
};

/**
 * Henter ut alle datoer i @arbeidstidEnkeltdager, sorterer dem på dato og returnerer array med ISODate
 * @param arbeidstidEnkeltdager
 * @returns ISODate[]
 */
export const getDagerFraEnkeltdagMap = (arbeidstidEnkeltdager: ArbeidstidEnkeltdagMap): ISODate[] => {
    return Object.keys(arbeidstidEnkeltdager).sort();
};
