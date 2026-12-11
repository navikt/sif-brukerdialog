import {
    ArbeiderIPeriodenSvar,
    Arbeidsaktivitet,
    Arbeidsaktiviteter,
    ArbeidsaktivitetType,
    ArbeidsgiverMedAnsettelseperioder,
    ArbeidstakerApiData,
    ArbeidstidApiData,
    ArbeidstidArbeidsaktivitetMap,
    ArbeidstidEndring,
    ArbeidstidEndringMap,
    ArbeidstidPeriodeApiDataMap,
    Arbeidsuke,
    UkjentArbeidsforholdSøknadsdata,
} from '@app/types';
import {
    DateRange,
    dateRangeToISODateRange,
    decimalDurationToISODuration,
    Duration,
    durationToISODuration,
    getDateRangesFromDates,
    ISODateToDate,
    sortDateRange,
} from '@navikt/sif-common-utils';
import { groupBy } from 'lodash';

import { getArbeidsukerIArbeidsaktivitet } from '../../søknad/steps/arbeidstid/arbeidstidStepUtils';
import { FeriedagMap } from '../../søknad/steps/lovbestemt-ferie/LovbestemtFerieStep';
import { getDagerFraEnkeltdagMap } from '../arbeidsukeUtils';
import { beregnEndretFaktiskArbeidstidPerDag, beregnSnittTimerPerDag } from '../beregnUtils';
import { getArbeidsukeUtenFerie } from '../getArbeidsukeUtenFerie';
import { getArbeidsaktivitetForUkjentArbeidsforhold } from '../ukjentArbeidsforholdUtils';

type ArbeidstidInfo = { perioder: ArbeidstidPeriodeApiDataMap };

export class ArbeidstidUtenArbeidsdagerError extends Error {}

const getEndretArbeidstid = (
    endringUkeMap: ArbeidstidEndringMap,
    arbeidsaktivitet: Arbeidsaktivitet,
    feriedager?: FeriedagMap,
): ArbeidstidPeriodeApiDataMap => {
    const perioderMedEndretArbeidstid: ArbeidstidPeriodeApiDataMap = {};
    const arbeidsuker = getArbeidsukerIArbeidsaktivitet(arbeidsaktivitet);
    const endringUkeKeys = Object.keys(endringUkeMap).sort();

    endringUkeKeys.forEach((isoDateRange) => {
        const endring = endringUkeMap[isoDateRange];
        const arbeidsuke = arbeidsuker[isoDateRange];
        const ukeUtenFerie = getArbeidsukeUtenFerie(arbeidsuke, feriedager);
        const antallDager = ukeUtenFerie.antallDagerMedArbeidstid;
        if (antallDager === 0 && endring.timer > 0) {
            throw new ArbeidstidUtenArbeidsdagerError('Positiv arbeidstid uten dager å fordele timene på');
        }

        const harFeriedager = antallDager < arbeidsuke.antallDagerMedArbeidstid;
        const minutterIUken = Math.round(endring.timer * 60);
        const faktiskUtenFerie =
            harFeriedager || antallDager === 0
                ? undefined
                : durationToISODuration(beregnEndretFaktiskArbeidstidPerDag(endring, antallDager));
        const fordelteTimer = new Map(
            getDagerFraEnkeltdagMap(ukeUtenFerie.arbeidstidEnkeltdager).map((dato, index) => {
                // Fordel restminuttene så ukesummen ikke endres ved avrunding per dag.
                const minutter = Math.floor(minutterIUken / antallDager) + Number(index < minutterIUken % antallDager);
                return [dato, faktiskUtenFerie ?? decimalDurationToISODuration(minutter / 60)] as const;
            }),
        );
        const dager = Object.entries(arbeidsuke.arbeidstidEnkeltdager).map(([dato, dag]) => {
            const normalt = harFeriedager ? dag.normalt : arbeidsuke.normalt.dag;
            return {
                dato,
                normalt: durationToISODuration(normalt),
                faktisk: fordelteTimer.get(dato) ?? decimalDurationToISODuration(0),
            };
        });

        const grupper: Record<string, typeof dager> = groupBy(dager, ({ normalt, faktisk }) => `${normalt}/${faktisk}`);
        Object.values(grupper).forEach((gruppe) => {
            const { normalt, faktisk } = gruppe[0];
            getDateRangesFromDates(gruppe.map(({ dato }) => ISODateToDate(dato))).forEach((periode) => {
                perioderMedEndretArbeidstid[dateRangeToISODateRange(periode)] = {
                    jobberNormaltTimerPerDag: normalt,
                    faktiskArbeidTimerPerDag: faktisk,
                    _opprinneligNormaltPerDag: normalt,
                    _opprinneligFaktiskPerDag: arbeidsuke.faktisk
                        ? durationToISODuration(arbeidsuke.faktisk.dag)
                        : undefined,
                };
            });
        });
    });

    return perioderMedEndretArbeidstid;
};

const getArbeidsaktivitetArbeidstidInfo = (
    aktivitet: Arbeidsaktivitet,
    aktivitetEndring?: ArbeidstidEndringMap,
    feriedager?: FeriedagMap,
): ArbeidstidInfo | undefined => {
    if (aktivitetEndring && aktivitet && Object.keys(aktivitetEndring).length > 0) {
        const perioder = getEndretArbeidstid(aktivitetEndring, aktivitet, feriedager);
        return Object.keys(perioder).length > 0 ? { perioder } : undefined;
    }
    return undefined;
};

export const getArbeidstidApiDataFromSøknadsdata = (
    endringsperiode: DateRange,
    søknadsperioder: DateRange[],
    arbeidsaktivitetEndring: ArbeidstidArbeidsaktivitetMap,
    arbeidsaktiviteter: Arbeidsaktiviteter,
    arbeidsgivereIkkeISak: ArbeidsgiverMedAnsettelseperioder[],
    ukjentArbeidsforhold?: UkjentArbeidsforholdSøknadsdata,
    feriedager?: FeriedagMap,
): ArbeidstidApiData => {
    const frilansAktivitetEndring = arbeidsaktivitetEndring[ArbeidsaktivitetType.frilanser]?.endringer;
    const selvstendigNæringsdrivendeAktivitetEndring =
        arbeidsaktivitetEndring[ArbeidsaktivitetType.selvstendigNæringsdrivende]?.endringer;
    const arbeidstakerList: ArbeidstakerApiData[] = [];

    /** Eksisterende arbeidsaktiviteter */
    arbeidsaktiviteter.arbeidstakerAktiviteter.forEach((aktivitet) => {
        const endringer = arbeidsaktivitetEndring[aktivitet.key]?.endringer;

        if (endringer) {
            const {
                arbeidsgiver: { organisasjonsnummer, navn },
            } = aktivitet;
            const arbeidstidInfo = getArbeidsaktivitetArbeidstidInfo(aktivitet, endringer, feriedager);
            if (arbeidstidInfo) {
                arbeidstakerList.push({
                    organisasjonsnavn: navn,
                    organisasjonsnummer,
                    arbeidstidInfo,
                    _erUkjentArbeidsforhold: false,
                });
            }
        }
    });

    /** Ukjente arbeidsgivere */
    if (ukjentArbeidsforhold) {
        arbeidsgivereIkkeISak.forEach((arbeidsgiver) => {
            const endring = arbeidsaktivitetEndring[arbeidsgiver.key];
            if (!endring) {
                return;
            }
            const { arbeiderIPerioden } = endring;
            const arbeidsforhold = ukjentArbeidsforhold.arbeidsforhold.find(
                (a) => a.arbeidsgiverKey === arbeidsgiver.key,
            );
            if (!arbeidsforhold || !arbeiderIPerioden) {
                throw 'Ukjent arbeidsgiver mangler informasjon om arbeidstid';
            }
            if (arbeidsforhold.erAnsatt === false) {
                return;
            }

            const arbeidsaktivitet = getArbeidsaktivitetForUkjentArbeidsforhold(
                søknadsperioder,
                arbeidsgiver,
                arbeidsforhold,
                endringsperiode,
                arbeiderIPerioden,
            );

            const arbeidsuker = getArbeidsukerIArbeidsaktivitet(arbeidsaktivitet);
            const arbeidstidInfo: ArbeidstidInfo = {
                perioder: {},
            };
            Object.keys(arbeidsuker).forEach((key) => {
                const arbeidsuke = arbeidsuker[key];
                const ukeEndring = endring.endringer[key];

                const faktiskArbeidTimerPerDag = getFaktiskArbeidTimerPerDagForUkjentArbeidsforhold(
                    arbeiderIPerioden,
                    arbeidsuke,
                    ukeEndring,
                );

                const jobberNormaltTimerPerDag = beregnSnittTimerPerDag(
                    arbeidsuke.normalt.uke,
                    arbeidsuke.antallDagerMedArbeidstid,
                );

                /** Splitt opp hvis det er enkeltdager i uken */
                const dagerSøktFor = getDagerFraEnkeltdagMap(arbeidsuke.arbeidstidEnkeltdager);
                const perioder = getDateRangesFromDates(dagerSøktFor.map(ISODateToDate));
                perioder.sort(sortDateRange).forEach((periode) => {
                    arbeidstidInfo.perioder[dateRangeToISODateRange(periode)] = {
                        jobberNormaltTimerPerDag: durationToISODuration(jobberNormaltTimerPerDag),
                        faktiskArbeidTimerPerDag: durationToISODuration(faktiskArbeidTimerPerDag),
                        _opprinneligNormaltPerDag: durationToISODuration(arbeidsuke.normalt.dag),
                        _opprinneligFaktiskPerDag: arbeidsuke.faktisk
                            ? durationToISODuration(arbeidsuke.faktisk.dag)
                            : undefined,
                    };
                });
            });

            arbeidstakerList.push({
                _erUkjentArbeidsforhold: true,
                _arbeiderIPerioden: arbeiderIPerioden,
                arbeidstidInfo,
                organisasjonsnummer: arbeidsgiver.organisasjonsnummer,
                organisasjonsnavn: arbeidsgiver.navn,
            });
        });
    }

    return {
        arbeidstakerList,
        frilanserArbeidstidInfo: arbeidsaktiviteter.frilanser
            ? getArbeidsaktivitetArbeidstidInfo(arbeidsaktiviteter.frilanser, frilansAktivitetEndring, feriedager)
            : undefined,
        selvstendigNæringsdrivendeArbeidstidInfo: arbeidsaktiviteter.selvstendigNæringsdrivende
            ? getArbeidsaktivitetArbeidstidInfo(
                  arbeidsaktiviteter.selvstendigNæringsdrivende,
                  selvstendigNæringsdrivendeAktivitetEndring,
                  feriedager,
              )
            : undefined,
    };
};

export const getFaktiskArbeidTimerPerDagForUkjentArbeidsforhold = (
    arbeiderIPerioden: ArbeiderIPeriodenSvar,
    arbeidsuke: Pick<Arbeidsuke, 'normalt' | 'antallDagerMedArbeidstid'>,
    endring?: ArbeidstidEndring,
): Duration => {
    if (!endring && arbeiderIPerioden === ArbeiderIPeriodenSvar.redusert) {
        throw 'Faktisk arbeidstid mangler for redusert arbeidsforhold';
    }
    if (endring) {
        return beregnEndretFaktiskArbeidstidPerDag(endring, arbeidsuke.antallDagerMedArbeidstid);
    }
    return arbeiderIPerioden === ArbeiderIPeriodenSvar.heltFravær
        ? {
              hours: '0',
              minutes: '0',
          }
        : arbeidsuke.normalt.dag;
};
