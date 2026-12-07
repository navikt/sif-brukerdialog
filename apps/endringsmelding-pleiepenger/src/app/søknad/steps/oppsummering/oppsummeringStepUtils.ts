import { ArbeidstidUkerItem } from '@app/modules/arbeidstid-uker/types/ArbeidstidUkerItem';
import {
    ArbeidsgiverMedAnsettelseperioder,
    ArbeidstidApiData,
    ArbeidstidPeriodeApiData,
    ArbeidstidPeriodeApiDataMap,
    ArbeidsukeMap,
    LovbestemtFerieApiData,
    TilsynsordningApiData,
    UkjentArbeidsforholdApiData,
} from '@app/types';
import {
    DagMedEndretTilsyn,
    erKortArbeidsuke,
    getLovbestemtFerieOppsummeringInfo,
    getTilsynsordningOppsummeringInfo,
    getTimerPerUkeFraTimerPerDag,
} from '@app/utils';
import {
    dateFormatter,
    getDatesInDateRange,
    isDateInDateRange,
    ISODateRange,
    ISODateRangeToDateRange,
    ISODurationToDecimalDuration,
    ISODurationToDuration,
    numberDurationAsDuration,
    summarizeDurations,
} from '@navikt/sif-common-utils';

const harEndringerIArbeidstid = (arbeidstid?: ArbeidstidApiData): boolean => {
    if (!arbeidstid) {
        return false;
    }
    const { arbeidstakerList, frilanserArbeidstidInfo, selvstendigNæringsdrivendeArbeidstidInfo } = arbeidstid;
    return (
        (arbeidstakerList !== undefined && arbeidstakerList.length > 0) ||
        frilanserArbeidstidInfo !== undefined ||
        selvstendigNæringsdrivendeArbeidstidInfo !== undefined
    );
};

const harEndringerILovbestemtFerieApiData = (lovbestemtFerie?: LovbestemtFerieApiData): boolean => {
    if (!lovbestemtFerie) {
        return false;
    }
    return Object.keys(lovbestemtFerie.perioder).length > 0;
};

const harEndringerITilsynsordningApiData = (tilsynsordning?: TilsynsordningApiData): boolean => {
    if (!tilsynsordning) {
        return false;
    }
    return Object.keys(tilsynsordning.perioder).length > 0;
};

const getArbeidsukeListItemFromArbeidstidPeriodeApiData = (
    { faktiskArbeidTimerPerDag, _opprinneligFaktiskPerDag, _opprinneligNormaltPerDag }: ArbeidstidPeriodeApiData,
    isoDateRange: ISODateRange,
): ArbeidstidUkerItem => {
    const periode = ISODateRangeToDateRange(isoDateRange);
    const antallDagerMedArbeidstid = getDatesInDateRange(periode).length;

    const arbeidsuke: ArbeidstidUkerItem = {
        id: isoDateRange,
        kanEndres: false,
        kanVelges: false,
        isoDateRange,
        periode,
        antallDagerMedArbeidstid,
        erKortUke: erKortArbeidsuke(periode),
        opprinnelig: {
            normalt: getTimerPerUkeFraTimerPerDag(
                ISODurationToDuration(_opprinneligNormaltPerDag),
                antallDagerMedArbeidstid,
            ),
            faktisk: _opprinneligFaktiskPerDag
                ? getTimerPerUkeFraTimerPerDag(
                      ISODurationToDuration(_opprinneligFaktiskPerDag),
                      antallDagerMedArbeidstid,
                  )
                : undefined,
        },
        endret: {
            faktisk: getTimerPerUkeFraTimerPerDag(
                ISODurationToDuration(faktiskArbeidTimerPerDag),
                antallDagerMedArbeidstid,
            ),
        },
    };
    return arbeidsuke;
};

/**
 * Perioder i samme uke vises som én uke, med periode og opprinnelig arbeidstid fra k9, likt arbeidstidsteget.
 * Perioden tar med feriedager, slik at uka bare er kort når pleiepengeperioden kutter den.
 */
const slåSammenPerUke = (items: ArbeidstidUkerItem[], arbeidsukerFraSak: ArbeidsukeMap): ArbeidstidUkerItem[] => {
    const uker = new Map<string, ArbeidstidUkerItem>();
    items.forEach((item) => {
        const uke = Object.values(arbeidsukerFraSak).find((u) => isDateInDateRange(item.periode.from, u.periode));
        if (!uke) {
            uker.set(item.id, item);
            return;
        }
        const eksisterende = uker.get(uke.isoDateRange);
        if (!eksisterende) {
            uker.set(uke.isoDateRange, {
                ...item,
                id: uke.isoDateRange,
                isoDateRange: uke.isoDateRange,
                periode: uke.periode,
                erKortUke: erKortArbeidsuke(uke.periode),
                opprinnelig: { normalt: uke.normalt.uke, faktisk: uke.faktisk?.uke },
            });
            return;
        }
        uker.set(uke.isoDateRange, {
            ...eksisterende,
            antallDagerMedArbeidstid: eksisterende.antallDagerMedArbeidstid + item.antallDagerMedArbeidstid,
            endret: {
                faktisk: numberDurationAsDuration(
                    summarizeDurations([eksisterende.endret?.faktisk, item.endret?.faktisk]),
                ),
            },
        });
    });
    return Array.from(uker.values());
};

const getArbeidstidUkerItems = (
    perioder: ArbeidstidPeriodeApiDataMap,
    arbeidsukerFraSak?: ArbeidsukeMap,
): ArbeidstidUkerItem[] => {
    const items = Object.keys(perioder)
        .sort()
        .map((isoDateRange) => getArbeidsukeListItemFromArbeidstidPeriodeApiData(perioder[isoDateRange], isoDateRange));
    return arbeidsukerFraSak ? slåSammenPerUke(items, arbeidsukerFraSak) : items;
};

/** Alle periodene må ha gyldig arbeidstid per dag, ellers kan én gyldig periode skjule en ugyldig */
const erArbeidstidInfoGyldig = (perioderMap: ArbeidstidPeriodeApiDataMap): boolean => {
    const perioder = Object.values(perioderMap);
    return (
        perioder.length > 0 &&
        perioder.every((value) => {
            const duration = ISODurationToDecimalDuration(value.faktiskArbeidTimerPerDag);
            return duration !== undefined && duration <= 24;
        })
    );
};

const erArbeidstidEndringerGyldig = (arbeidstid?: ArbeidstidApiData): boolean => {
    if (arbeidstid === undefined) {
        return true;
    }
    const { arbeidstakerList, frilanserArbeidstidInfo, selvstendigNæringsdrivendeArbeidstidInfo } = arbeidstid;
    return [
        ...arbeidstakerList.map((a) => a.arbeidstidInfo),
        frilanserArbeidstidInfo,
        selvstendigNæringsdrivendeArbeidstidInfo,
    ].every((info) => info === undefined || erArbeidstidInfoGyldig(info.perioder));
};

/** Minst ett arbeidsforhold (arbeidstaker, frilans eller selvstendig) har en periode med endret arbeidstid */
const harEndretArbeidstidIPerioder = (arbeidstid?: ArbeidstidApiData): boolean =>
    !!arbeidstid &&
    [
        ...arbeidstid.arbeidstakerList.map((a) => a.arbeidstidInfo.perioder),
        arbeidstid.frilanserArbeidstidInfo?.perioder,
        arbeidstid.selvstendigNæringsdrivendeArbeidstidInfo?.perioder,
    ].some((perioder) => perioder && Object.keys(perioder).length > 0);

const getFerieEndringer = (lovbestemtFerie?: LovbestemtFerieApiData) => {
    if (!lovbestemtFerie) {
        return { harLagtTil: false, harFjernet: false };
    }
    const { perioderLagtTil, perioderFjernet } = getLovbestemtFerieOppsummeringInfo(lovbestemtFerie);
    return { harLagtTil: perioderLagtTil.length > 0, harFjernet: perioderFjernet.length > 0 };
};

export type NyttArbeidsforhold = {
    arbeidsgiver: ArbeidsgiverMedAnsettelseperioder;
    arbeidsforhold: UkjentArbeidsforholdApiData;
};

/** Arbeidsgivere som ikke er i saken, og som bruker har svart på */
const getNyeArbeidsforhold = (
    arbeidsgivereIkkeISak: ArbeidsgiverMedAnsettelseperioder[],
    ukjenteArbeidsforhold: UkjentArbeidsforholdApiData[] = [],
): NyttArbeidsforhold[] =>
    arbeidsgivereIkkeISak.flatMap((arbeidsgiver) => {
        const arbeidsforhold = ukjenteArbeidsforhold.find(
            (u) => u.organisasjonsnummer === arbeidsgiver.organisasjonsnummer,
        );
        return arbeidsforhold ? [{ arbeidsgiver, arbeidsforhold }] : [];
    });

export type OppsummeringEndringer = {
    arbeidstid: { erEndret: boolean };
    ferie: { erEndret: boolean; harLagtTil: boolean; harFjernet: boolean };
    tilsynsordning: { erEndret: boolean };
    harIngenEndringer: boolean;
    harEndretAlt: boolean;
};

/** Samlet utledning av hva bruker har endret, brukt av alle delene av oppsummeringen */
const getOppsummeringEndringer = ({
    lovbestemtFerie,
    arbeidstid,
    tilsynsordning,
}: {
    lovbestemtFerie?: LovbestemtFerieApiData;
    arbeidstid?: ArbeidstidApiData;
    tilsynsordning?: TilsynsordningApiData;
}): OppsummeringEndringer => {
    const ferie = getFerieEndringer(lovbestemtFerie);
    const arbeidstidErEndret = harEndretArbeidstidIPerioder(arbeidstid);
    const ferieErEndret = ferie.harLagtTil || ferie.harFjernet;
    const tilsynsordningErEndret = harEndringerITilsynsordningApiData(tilsynsordning);
    return {
        arbeidstid: { erEndret: arbeidstidErEndret },
        ferie: { erEndret: ferieErEndret, ...ferie },
        tilsynsordning: { erEndret: tilsynsordningErEndret },
        harIngenEndringer: !arbeidstidErEndret && !ferieErEndret && !tilsynsordningErEndret,
        harEndretAlt: arbeidstidErEndret && ferieErEndret && tilsynsordningErEndret,
    };
};

type MånedMedDagerMedEndretTilsyn = {
    måned: Date;
    dagerMedEndretTilsyn: DagMedEndretTilsyn[];
};
const getMånederMedDagerEndretTilsyn = (tilsynsordning: TilsynsordningApiData): MånedMedDagerMedEndretTilsyn[] => {
    const dagerMedEndretTilsyn = getTilsynsordningOppsummeringInfo(tilsynsordning);

    const månederMedDager: Record<string, MånedMedDagerMedEndretTilsyn> = {};
    for (const dag of dagerMedEndretTilsyn) {
        const måned = dateFormatter.monthFullYear(dag.dato);
        if (!månederMedDager[måned]) {
            månederMedDager[måned] = { måned: dag.dato, dagerMedEndretTilsyn: [] };
        }
        månederMedDager[måned].dagerMedEndretTilsyn.push(dag);
    }
    return Object.values(månederMedDager);
};

export const oppsummeringStepUtils = {
    getArbeidstidUkerItems,
    harEndringerILovbestemtFerieApiData,
    harEndringerIArbeidstid,
    harEndringerITilsynsordningApiData,
    erArbeidstidEndringerGyldig,
    getOppsummeringEndringer,
    getMånederMedDagerEndretTilsyn,
    getNyeArbeidsforhold,
};
