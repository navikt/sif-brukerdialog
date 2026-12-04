import { ArbeidstidUkerItem } from '@app/modules/arbeidstid-uker/types/ArbeidstidUkerItem';
import {
    ArbeidsgiverMedAnsettelseperioder,
    ArbeidstakerApiData,
    ArbeidstidApiData,
    ArbeidstidPeriodeApiData,
    ArbeidstidPeriodeApiDataMap,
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
    dateToISODate,
    getDatesInDateRange,
    ISODateRange,
    ISODateRangeToDateRange,
    ISODurationToDecimalDuration,
    ISODurationToDuration,
} from '@navikt/sif-common-utils';

import { FeriedagMap } from '../lovbestemt-ferie/LovbestemtFerieStep';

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

const getArbeidstidUkerItems = (perioder: ArbeidstidPeriodeApiDataMap): ArbeidstidUkerItem[] => {
    const arbeidsuker: ArbeidstidUkerItem[] = [];
    Object.keys(perioder)
        .sort()
        .forEach((isoDateRange) => {
            arbeidsuker.push(getArbeidsukeListItemFromArbeidstidPeriodeApiData(perioder[isoDateRange], isoDateRange));
        });
    return arbeidsuker;
};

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

const getNyeArbeidsforholdMedBareFerie = (
    arbeidstid?: ArbeidstidApiData,
    feriedager: FeriedagMap = {},
): ArbeidstakerApiData[] =>
    (arbeidstid?.arbeidstakerList ?? []).filter((arbeidsforhold) => {
        if (!arbeidsforhold._erUkjentArbeidsforhold) {
            return false;
        }
        const dager = Object.keys(arbeidsforhold.arbeidstidInfo.perioder).flatMap((periode) =>
            getDatesInDateRange(ISODateRangeToDateRange(periode), true),
        );
        return dager.length > 0 && dager.every((dag) => feriedager[dateToISODate(dag)]?.skalHaFerie === true);
    });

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
    getNyeArbeidsforholdMedBareFerie,
    getOppsummeringEndringer,
    getMånederMedDagerEndretTilsyn,
    getNyeArbeidsforhold,
};
