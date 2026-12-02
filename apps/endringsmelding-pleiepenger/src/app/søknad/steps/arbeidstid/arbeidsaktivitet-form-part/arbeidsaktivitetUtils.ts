import { ArbeidstidUkerItem } from '@app/modules/arbeidstid-uker/types/ArbeidstidUkerItem';
import {
    ArbeidstidEndring,
    ArbeidstidEndringMap,
    Arbeidsuke,
    ArbeidsukeMap,
    LovbestemtFerieSøknadsdata,
    PeriodeMedArbeidstid,
} from '@app/types';
import {
    beregnEndretArbeidstidForUke,
    erArbeidsukeEndret,
    erKortArbeidsuke,
    getLovbestemtFerieSøknadsdataForPeriode,
} from '@app/utils';
import { durationUtils } from '@navikt/sif-common-utils';
import dayjs from 'dayjs';
import { uniqBy } from 'lodash';

const sorterItemsPåStartdato = (u1: ArbeidstidUkerItem, u2: ArbeidstidUkerItem): number => {
    return dayjs(u1.periode.from).isBefore(u2.periode.from) ? -1 : 1;
};

const sorterListeItems = (items: ArbeidstidUkerItem[]): ArbeidstidUkerItem[] => {
    return items.sort(sorterItemsPåStartdato);
};

const arbeidsukeToArbeidstidUkerItem = (
    arbeidsuke: Arbeidsuke,
    endring: ArbeidstidEndring | undefined,
    dagerMedFerie: Date[] | undefined = [],
    dagerMedFjernetFerie: Date[] | undefined = [],
): ArbeidstidUkerItem => {
    const erKortUke = erKortArbeidsuke(arbeidsuke.periode);
    return {
        id: arbeidsuke.isoDateRange,
        isoDateRange: arbeidsuke.isoDateRange,
        periode: arbeidsuke.periode,
        kanEndres: durationUtils.durationIsGreatherThanZero(arbeidsuke.normalt.uke),
        kanVelges: !erKortUke && dagerMedFerie.length === 0,
        antallDagerMedArbeidstid: arbeidsuke.antallDagerMedArbeidstid,
        erKortUke,
        harFeriedager: dagerMedFerie && dagerMedFerie.length > 0,
        harFjernetFeriedager: dagerMedFjernetFerie && dagerMedFjernetFerie.length > 0,
        ferie: {
            dagerMedFerie,
            dagerMedFjernetFerie,
        },
        opprinnelig: {
            faktisk: arbeidsuke.faktisk?.uke,
            normalt: arbeidsuke.normalt.uke,
        },
        endret: endring
            ? {
                  faktisk: beregnEndretArbeidstidForUke(endring, arbeidsuke.antallDagerMedArbeidstid),
              }
            : undefined,
    };
};

const getArbeidstidUkerItemFromArbeidsuker = (
    arbeidsuker: ArbeidsukeMap,
    endringer: ArbeidstidEndringMap = {},
    lovbestemtFerie?: LovbestemtFerieSøknadsdata,
): ArbeidstidUkerItem[] => {
    const items: ArbeidstidUkerItem[] = [];
    Object.keys(arbeidsuker).map((key) => {
        const arbeidsuke = arbeidsuker[key];
        const endring = endringer[arbeidsuke.isoDateRange];
        const ferieIPerioden = lovbestemtFerie
            ? getLovbestemtFerieSøknadsdataForPeriode(lovbestemtFerie, arbeidsuke.periode)
            : undefined;

        items.push(
            arbeidsukeToArbeidstidUkerItem(
                arbeidsuke,
                endring,
                ferieIPerioden?.feriedagerMeta.datoerMedFerie,
                ferieIPerioden?.feriedagerMeta.datoerFjernet,
            ),
        );
    });
    return items;
};

export const getEndringerForArbeidsukeForm = (
    arbeidsukerForEndring: Arbeidsuke[],
    endringerMap: ArbeidstidEndringMap,
): ArbeidstidEndring | undefined => {
    const endringer = uniqBy(
        arbeidsukerForEndring.map((uke) => endringerMap[uke.isoDateRange]),
        (e) => JSON.stringify(e),
    );
    return endringer.length === 1 ? endringer[0] : undefined;
};

export const harEndretArbeidstidIPeriode = (
    periode: PeriodeMedArbeidstid,
    endringer: ArbeidstidEndringMap = {},
    erUkjentArbeidsforhold = false,
): boolean =>
    Object.keys(endringer).some((key) => {
        const arbeidsuke = periode.arbeidsuker[key];
        if (!arbeidsuke) {
            return false;
        }
        /** Ukjente arbeidsforhold har ingen opprinnelig arbeidstid i saken, så alle uker sendes inn */
        return erUkjentArbeidsforhold || erArbeidsukeEndret(arbeidsuke, endringer[key]);
    });

export const arbeidsaktivitetUtils = {
    getArbeidstidUkerItemFromArbeidsuker,
    sorterListeItems,
};
