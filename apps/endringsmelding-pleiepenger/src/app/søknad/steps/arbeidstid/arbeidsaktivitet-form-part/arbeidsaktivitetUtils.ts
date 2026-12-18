import { ArbeidstidUkerItem } from '@app/modules/arbeidstid-uker/types/ArbeidstidUkerItem';
import {
    ArbeidstidEndring,
    ArbeidstidEndringMap,
    Arbeidsuke,
    ArbeidsukeMap,
    LovbestemtFerieSøknadsdata,
} from '@app/types';
import {
    beregnEndretArbeidstidForUke,
    erKortArbeidsuke,
    getArbeidsukeUtenFerie,
    getLovbestemtFerieSøknadsdataForPeriode,
} from '@app/utils';
import { decimalDurationToDuration, durationUtils } from '@navikt/sif-common-utils';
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
    arbeidstidFordelesUtenomFerie = false,
): ArbeidstidUkerItem => {
    const erKortUke = erKortArbeidsuke(arbeidsuke.periode);
    return {
        id: arbeidsuke.isoDateRange,
        isoDateRange: arbeidsuke.isoDateRange,
        periode: arbeidsuke.periode,
        kanEndres:
            arbeidsuke.antallDagerMedArbeidstid > 0 && durationUtils.durationIsGreatherThanZero(arbeidsuke.normalt.uke),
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
                  faktisk: arbeidstidFordelesUtenomFerie
                      ? decimalDurationToDuration(endring.timer)
                      : beregnEndretArbeidstidForUke(endring, arbeidsuke.antallDagerMedArbeidstid),
              }
            : undefined,
    };
};

const getArbeidstidUkerItemFromArbeidsuker = (
    arbeidsuker: ArbeidsukeMap,
    endringer: ArbeidstidEndringMap = {},
    lovbestemtFerie?: LovbestemtFerieSøknadsdata,
    erUkjentArbeidsforhold = false,
): ArbeidstidUkerItem[] => {
    const items: ArbeidstidUkerItem[] = [];
    Object.keys(arbeidsuker).map((key) => {
        const arbeidsuke = erUkjentArbeidsforhold
            ? arbeidsuker[key]
            : getArbeidsukeUtenFerie(arbeidsuker[key], lovbestemtFerie?.feriedager);
        const endring = endringer[arbeidsuke.isoDateRange];
        const ferieIPerioden = lovbestemtFerie
            ? getLovbestemtFerieSøknadsdataForPeriode(lovbestemtFerie, arbeidsuke.periode)
            : undefined;

        items.push(
            arbeidsukeToArbeidstidUkerItem(
                arbeidsuke,
                arbeidsuke.antallDagerMedArbeidstid > 0 ? endring : undefined,
                ferieIPerioden?.feriedagerMeta.datoerMedFerie,
                ferieIPerioden?.feriedagerMeta.datoerFjernet,
                arbeidsuke.antallDagerMedArbeidstid < arbeidsuker[key].antallDagerMedArbeidstid,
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

export const arbeidsaktivitetUtils = {
    getArbeidstidUkerItemFromArbeidsuker,
    sorterListeItems,
};
