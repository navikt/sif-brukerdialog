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
    ArbeidsukeMap,
    DurationMedSekunder,
    PeriodeMedArbeidstid,
    UkjentArbeidsforholdSøknadsdata,
} from '@app/types';
import {
    DateRange,
    dateRangeToISODateRange,
    getDateRangesFromDates,
    ISODate,
    ISODateToDate,
    sortDateRange,
} from '@navikt/sif-common-utils';

import { getArbeidsukerIArbeidsaktivitet } from '../../søknad/steps/arbeidstid/arbeidstidStepUtils';
import { erArbeidsukeEndret, getDagerFraEnkeltdagMap } from '../arbeidsukeUtils';
import { beregnEndretFaktiskArbeidstidPerDag, beregnSnittTimerPerDag } from '../beregnUtils';
import { durationToISODurationMedSekunder } from '../durationMedSekunderUtils';
import { getArbeidsaktivitetForUkjentArbeidsforhold } from '../ukjentArbeidsforholdUtils';

type ArbeidstidInfo = { perioder: ArbeidstidPeriodeApiDataMap };

type ArbeidstidPeriode = {
    periode: DateRange;
    normalt: DurationMedSekunder;
    faktisk?: DurationMedSekunder;
};

const getArbeidstidPerioder = (arbeidsuke: Arbeidsuke): ArbeidstidPeriode[] => {
    const dagerMedLikArbeidstid = new Map<string, ISODate[]>();
    getDagerFraEnkeltdagMap(arbeidsuke.arbeidstidEnkeltdager).forEach((isoDate) => {
        const arbeidstid = arbeidsuke.arbeidstidEnkeltdager[isoDate];
        const key = `${durationToISODurationMedSekunder(arbeidstid.normalt)}/${
            arbeidstid.faktisk ? durationToISODurationMedSekunder(arbeidstid.faktisk) : ''
        }`;
        dagerMedLikArbeidstid.set(key, [...(dagerMedLikArbeidstid.get(key) ?? []), isoDate]);
    });

    return Array.from(dagerMedLikArbeidstid.values()).flatMap((dager) =>
        getDateRangesFromDates(dager.map(ISODateToDate)).map((periode) => {
            const arbeidstid = arbeidsuke.arbeidstidEnkeltdager[dager[0]];
            return {
                periode,
                normalt: arbeidstid.normalt,
                faktisk: arbeidstid.faktisk,
            };
        }),
    );
};

const getAlleArbeidsukerIPerioder = (perioder: PeriodeMedArbeidstid[]): ArbeidsukeMap => {
    const arbeidsukerMap: ArbeidsukeMap = {};
    perioder.forEach(({ arbeidsuker }) => {
        Object.keys(arbeidsuker).forEach((key) => {
            arbeidsukerMap[key] = arbeidsuker[key];
        });
    });
    return arbeidsukerMap;
};

const getEndretArbeidstid = (
    endringUkeMap: ArbeidstidEndringMap,
    arbeidsaktivitet: Arbeidsaktivitet,
): ArbeidstidPeriodeApiDataMap => {
    const perioderMedEndretArbeidstid: ArbeidstidPeriodeApiDataMap = {};

    const endringUkeKeys = Object.keys(endringUkeMap).sort();

    endringUkeKeys.forEach((isoDateRange) => {
        const endring = endringUkeMap[isoDateRange];
        const arbeidsuker = getAlleArbeidsukerIPerioder(arbeidsaktivitet.perioderMedArbeidstid);
        const arbeidsuke = arbeidsuker[isoDateRange];
        const { antallDagerMedArbeidstid } = arbeidsuke;

        if (!erArbeidsukeEndret(arbeidsuke, endring)) {
            return;
        }

        const faktiskArbeidTimerPerDag = beregnEndretFaktiskArbeidstidPerDag(endring, antallDagerMedArbeidstid);

        const perioder = getArbeidstidPerioder(arbeidsuke);
        perioder
            .sort((a, b) => sortDateRange(a.periode, b.periode))
            .forEach((periode) => {
                perioderMedEndretArbeidstid[dateRangeToISODateRange(periode.periode)] = {
                    jobberNormaltTimerPerDag: durationToISODurationMedSekunder(periode.normalt),
                    faktiskArbeidTimerPerDag: durationToISODurationMedSekunder(faktiskArbeidTimerPerDag),
                    _opprinneligNormaltPerDag: durationToISODurationMedSekunder(periode.normalt),
                    _opprinneligFaktiskPerDag: periode.faktisk
                        ? durationToISODurationMedSekunder(periode.faktisk)
                        : undefined,
                };
            });
    });

    return perioderMedEndretArbeidstid;
};

const getArbeidsaktivitetArbeidstidInfo = (
    aktivitet: Arbeidsaktivitet,
    aktivitetEndring?: ArbeidstidEndringMap,
): ArbeidstidInfo | undefined => {
    if (!aktivitetEndring || !aktivitet) {
        return undefined;
    }
    const perioder = getEndretArbeidstid(aktivitetEndring, aktivitet);
    return Object.keys(perioder).length > 0 ? { perioder } : undefined;
};

export const getArbeidstidApiDataFromSøknadsdata = (
    endringsperiode: DateRange,
    søknadsperioder: DateRange[],
    arbeidsaktivitetEndring: ArbeidstidArbeidsaktivitetMap,
    arbeidsaktiviteter: Arbeidsaktiviteter,
    arbeidsgivereIkkeISak: ArbeidsgiverMedAnsettelseperioder[],
    ukjentArbeidsforhold?: UkjentArbeidsforholdSøknadsdata,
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
            const arbeidstidInfo = getArbeidsaktivitetArbeidstidInfo(aktivitet, endringer);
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

                const perioder = getArbeidstidPerioder(arbeidsuke);
                perioder
                    .sort((a, b) => sortDateRange(a.periode, b.periode))
                    .forEach((periode) => {
                        arbeidstidInfo.perioder[dateRangeToISODateRange(periode.periode)] = {
                            jobberNormaltTimerPerDag: durationToISODurationMedSekunder(jobberNormaltTimerPerDag),
                            faktiskArbeidTimerPerDag: durationToISODurationMedSekunder(faktiskArbeidTimerPerDag),
                            _opprinneligNormaltPerDag: durationToISODurationMedSekunder(periode.normalt),
                            _opprinneligFaktiskPerDag: periode.faktisk
                                ? durationToISODurationMedSekunder(periode.faktisk)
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
            ? getArbeidsaktivitetArbeidstidInfo(arbeidsaktiviteter.frilanser, frilansAktivitetEndring)
            : undefined,
        selvstendigNæringsdrivendeArbeidstidInfo: arbeidsaktiviteter.selvstendigNæringsdrivende
            ? getArbeidsaktivitetArbeidstidInfo(
                  arbeidsaktiviteter.selvstendigNæringsdrivende,
                  selvstendigNæringsdrivendeAktivitetEndring,
              )
            : undefined,
    };
};

export const getFaktiskArbeidTimerPerDagForUkjentArbeidsforhold = (
    arbeiderIPerioden: ArbeiderIPeriodenSvar,
    arbeidsuke: Pick<Arbeidsuke, 'normalt' | 'antallDagerMedArbeidstid'>,
    endring?: ArbeidstidEndring,
): DurationMedSekunder => {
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
