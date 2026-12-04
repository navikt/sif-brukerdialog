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
    ArbeidstidPeriodeApiData,
    ArbeidstidPeriodeApiDataMap,
    Arbeidsuke,
    UkjentArbeidsforholdSøknadsdata,
} from '@app/types';
import {
    DateRange,
    dateRangeToISODateRange,
    Duration,
    durationToISODuration,
    getDateRangesFromDates,
    ISODate,
    ISODateToDate,
    sortDateRange,
} from '@navikt/sif-common-utils';

import { getArbeidsukerIArbeidsaktivitet } from '../../søknad/steps/arbeidstid/arbeidstidStepUtils';
import { FeriedagMap } from '../../søknad/steps/lovbestemt-ferie/LovbestemtFerieStep';
import { getDagerFraEnkeltdagMap } from '../arbeidsukeUtils';
import { beregnEndretFaktiskArbeidstidPerDag, beregnSnittTimerPerDag } from '../beregnUtils';
import { getArbeidsukeUtenFerie } from '../getArbeidsukeUtenFerie';
import { getArbeidsaktivitetForUkjentArbeidsforhold } from '../ukjentArbeidsforholdUtils';

type ArbeidstidInfo = { perioder: ArbeidstidPeriodeApiDataMap };

const getEndretArbeidstid = (
    endringUkeMap: ArbeidstidEndringMap,
    arbeidsaktivitet: Arbeidsaktivitet,
    feriedager?: FeriedagMap,
): ArbeidstidPeriodeApiDataMap => {
    const perioderMedEndretArbeidstid: ArbeidstidPeriodeApiDataMap = {};
    const arbeidsuker = getArbeidsukerIArbeidsaktivitet(arbeidsaktivitet, feriedager);
    const endringUkeKeys = Object.keys(endringUkeMap).sort();

    endringUkeKeys.forEach((isoDateRange) => {
        const endring = endringUkeMap[isoDateRange];
        const arbeidsuke = arbeidsuker[isoDateRange];
        const { antallDagerMedArbeidstid } = arbeidsuke;
        if (antallDagerMedArbeidstid === 0) {
            return;
        }
        const dagerSøktFor = getDagerFraEnkeltdagMap(arbeidsuke.arbeidstidEnkeltdager);

        const jobberNormaltTimerPerDag = beregnSnittTimerPerDag(arbeidsuke.normalt.uke, antallDagerMedArbeidstid);
        const faktiskArbeidTimerPerDag = beregnEndretFaktiskArbeidstidPerDag(endring, antallDagerMedArbeidstid);

        /** Splitt opp hvis det er enkeltdager i uken */
        const perioder = getDateRangesFromDates(dagerSøktFor.map(ISODateToDate));
        perioder.sort(sortDateRange).forEach((periode) => {
            perioderMedEndretArbeidstid[dateRangeToISODateRange(periode)] = {
                jobberNormaltTimerPerDag: durationToISODuration(jobberNormaltTimerPerDag),
                faktiskArbeidTimerPerDag: durationToISODuration(faktiskArbeidTimerPerDag),
                _opprinneligNormaltPerDag: durationToISODuration(arbeidsuke.normalt.dag),
                _opprinneligFaktiskPerDag: arbeidsuke.faktisk
                    ? durationToISODuration(arbeidsuke.faktisk.dag)
                    : undefined,
            };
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
            const perioder: Array<{ periode: DateRange; data: ArbeidstidPeriodeApiData }> = [];
            const leggTilPerioder = (dager: ISODate[], data: ArbeidstidPeriodeApiData) => {
                getDateRangesFromDates(dager.map(ISODateToDate)).forEach((periode) => perioder.push({ periode, data }));
            };

            Object.keys(arbeidsuker).forEach((key) => {
                const helUke = arbeidsuker[key];
                const arbeidsuke = getArbeidsukeUtenFerie(helUke, feriedager);
                const arbeidsdager = getDagerFraEnkeltdagMap(arbeidsuke.arbeidstidEnkeltdager);
                const opprinnelig = {
                    _opprinneligNormaltPerDag: durationToISODuration(helUke.normalt.dag),
                    _opprinneligFaktiskPerDag: helUke.faktisk ? durationToISODuration(helUke.faktisk.dag) : undefined,
                };

                /** Nytt arbeidsforhold må ha normalarbeidstid for alle dager, også feriedager */
                leggTilPerioder(
                    getDagerFraEnkeltdagMap(helUke.arbeidstidEnkeltdager).filter((dag) => !arbeidsdager.includes(dag)),
                    {
                        jobberNormaltTimerPerDag: durationToISODuration(helUke.normalt.dag),
                        faktiskArbeidTimerPerDag: durationToISODuration({ hours: '0', minutes: '0' }),
                        ...opprinnelig,
                    },
                );

                if (arbeidsdager.length === 0) {
                    return;
                }
                const faktiskArbeidTimerPerDag = getFaktiskArbeidTimerPerDagForUkjentArbeidsforhold(
                    arbeiderIPerioden,
                    arbeidsuke,
                    endring.endringer[key],
                );
                const jobberNormaltTimerPerDag = beregnSnittTimerPerDag(
                    arbeidsuke.normalt.uke,
                    arbeidsuke.antallDagerMedArbeidstid,
                );
                leggTilPerioder(arbeidsdager, {
                    jobberNormaltTimerPerDag: durationToISODuration(jobberNormaltTimerPerDag),
                    faktiskArbeidTimerPerDag: durationToISODuration(faktiskArbeidTimerPerDag),
                    ...opprinnelig,
                });
            });

            const arbeidstidInfo: ArbeidstidInfo = { perioder: {} };
            perioder
                .sort((a, b) => sortDateRange(a.periode, b.periode))
                .forEach(({ periode, data }) => {
                    arbeidstidInfo.perioder[dateRangeToISODateRange(periode)] = data;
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
