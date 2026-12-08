import {
    DateDurationMap,
    DateRange,
    Duration,
    getDatesInDateRange,
    getWeekDateRange,
    isDateWeekDay,
    ISODate,
    maxISODate,
    minISODate,
    nthItemFilter,
} from '@sif/utils';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';

import { GjentagelseEnkeltdag, GjentagelseType } from './types';

dayjs.extend(isoWeek);

const getDagerMedInterval = (interval: number, periode: DateRange): ISODate[] => {
    const ukedag = dayjs(periode.from).isoWeekday();
    return getDatesInDateRange(periode, true)
        .filter((dato) => dayjs(dato).isoWeekday() === ukedag)
        .filter((_, index) => nthItemFilter(index, interval));
};

export const getGjentagendeDager = (
    /** Hele søknadsperioden - avgrenset til tillatt endringsperiode */
    søknadsperiode: DateRange,
    /** Endringsperioden - dvs dager innenfor samme måned; kan være avkortet */
    endringsperiodeIMåned: DateRange,
    /** Datoen som skal endres/bruker har valgt */
    dato: ISODate,
    /** Gjentagelse for endringen */
    gjentagelse?: GjentagelseEnkeltdag,
): ISODate[] => {
    if (!gjentagelse) {
        return [dato];
    }

    let dager: ISODate[];

    switch (gjentagelse.gjentagelsetype) {
        case GjentagelseType.sammeDagUtMånedFom:
            dager = getDagerMedInterval(1, { from: dato, to: endringsperiodeIMåned.to });
            break;
        case GjentagelseType.sammeDagUtSøknadsperiodenFom:
            dager = getDagerMedInterval(1, { from: dato, to: søknadsperiode.to });
            break;
        case GjentagelseType.heleUken: {
            const uke = getWeekDateRange(dato, true);
            dager = getDatesInDateRange(
                {
                    from: maxISODate([uke.from, søknadsperiode.from])!,
                    to: minISODate([uke.to, søknadsperiode.to])!,
                },
                true,
            );
            break;
        }
        case GjentagelseType.heleMåneden:
            dager = getDatesInDateRange(endringsperiodeIMåned, true);
            break;
        case GjentagelseType.alleDagerUtSøknadsperioden:
            dager = getDatesInDateRange({ from: dato, to: søknadsperiode.to }, true);
            break;
        default:
            dager = [];
    }

    return dager.filter(isDateWeekDay);
};

export const getDagerMedNyTid = (
    /** Hele søknadsperioden */
    søknadsperiode: DateRange,
    /** Endringsperioden */
    endringsperiode: DateRange,
    /** Datoen som skal endres/bruker har valgt */
    valgtDato: ISODate,
    /** Varighet for endringen */
    varighet: Duration,
    /** Gjentagelse for endringen */
    gjentagelse?: GjentagelseEnkeltdag,
): DateDurationMap => {
    const datoerMedTid: DateDurationMap = {};
    getGjentagendeDager(søknadsperiode, endringsperiode, valgtDato, gjentagelse).forEach((dato) => {
        datoerMedTid[dato] = { ...varighet };
    });
    datoerMedTid[valgtDato] = { ...varighet };
    return datoerMedTid;
};
