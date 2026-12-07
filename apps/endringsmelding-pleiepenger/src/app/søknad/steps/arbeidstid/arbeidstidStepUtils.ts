import {
    ArbeiderIPeriodenSvar,
    Arbeidsaktivitet,
    ArbeidsaktivitetArbeidstaker,
    Arbeidsaktiviteter,
    ArbeidsaktivitetType,
    ArbeidstidArbeidsaktivitetMap,
    ArbeidstidEndring,
    ArbeidstidEndringMap,
    ArbeidstidSøknadsdata,
    Arbeidsuke,
    ArbeidsukeMap,
    Søknadsdata,
} from '@app/types';
import { beregnEndretArbeidstidForUke, getArbeidsukeUtenFerie } from '@app/utils';
import { IntlErrorObject } from '@navikt/sif-common-formik-ds';
import { durationsAreEqual, durationUtils, ISODateRange, numberDurationAsDuration } from '@navikt/sif-common-utils';

import { FeriedagMap } from '../lovbestemt-ferie/LovbestemtFerieStep';
import { ArbeidstidFormValues } from './ArbeidstidForm';

const arbeidstidInitialFormValues: ArbeidstidFormValues = {
    arbeidsaktivitet: {},
};

export const getArbeidstidStepInitialValues = (
    søknadsdata: Søknadsdata,
    formValues?: ArbeidstidFormValues,
): ArbeidstidFormValues => {
    if (formValues) {
        return formValues;
    }
    if (søknadsdata.arbeidstid === undefined) {
        return arbeidstidInitialFormValues;
    }
    return {
        arbeidsaktivitet: søknadsdata.arbeidstid.arbeidsaktivitet,
    };
};

export const getArbeidstidSøknadsdataFromFormValues = (values: ArbeidstidFormValues): ArbeidstidSøknadsdata => {
    const arbeidsaktivitet: ArbeidstidArbeidsaktivitetMap = {};
    Object.keys(values.arbeidsaktivitet).forEach((key) => {
        const aktivitet = values.arbeidsaktivitet[key];
        if (
            aktivitet.arbeiderIPerioden === undefined ||
            aktivitet.arbeiderIPerioden === ArbeiderIPeriodenSvar.redusert
        ) {
            const endringer = values.arbeidsaktivitet[key] ? values.arbeidsaktivitet[key].endringer : undefined;
            /** Legg til søknadsdata kun når det faktisk er endringer */
            if (endringer && Object.keys(endringer).length > 0) {
                arbeidsaktivitet[key] = {
                    endringer,
                    arbeiderIPerioden: aktivitet.arbeiderIPerioden,
                    mottarOmsorgsstønad: aktivitet.mottarOmsorgsstønad, // Gjelder kun frilans
                };
            }
        } else {
            /** Ukjent arbeidsforhold hvor en ikke kombinerer */
            arbeidsaktivitet[key] = {
                endringer: {},
                arbeiderIPerioden: aktivitet.arbeiderIPerioden,
                mottarOmsorgsstønad: undefined,
            };
        }
    });
    return { arbeidsaktivitet };
};

/**
 * Sammenligner ukesummen på dagene uten ferie. Ønsket oppførsel: lik ukesum regnes ikke som en endring,
 * selv om opprinnelig arbeidstid er fordelt ulikt på dagene. Bruker ser kun ukesummen, så det ser ikke ut som en endring.
 */
const erEndringLikOpprinnelig = (endring: ArbeidstidEndring, arbeidsuke: Arbeidsuke): boolean => {
    const faktiskPerDag = Object.values(arbeidsuke.arbeidstidEnkeltdager).map((dag) => dag.faktisk);
    if (faktiskPerDag.length === 0) {
        return false;
    }
    const endretUke = beregnEndretArbeidstidForUke(endring, faktiskPerDag.length);
    return durationsAreEqual(endretUke, numberDurationAsDuration(durationUtils.summarizeDurations(faktiskPerDag)));
};

/**
 * Fjerner endringer som gir samme arbeidstid som opprinnelig på dagene uten ferie.
 * Nye arbeidsforhold har ingen opprinnelig arbeidstid fra sak, så alle endringer beholdes.
 */
export const cleanupArbeidsaktivitetEndringer = (
    endringer: ArbeidstidEndringMap,
    arbeidsaktivitet: Arbeidsaktivitet,
    feriedager?: FeriedagMap,
): ArbeidstidEndringMap => {
    if (arbeidsaktivitet.type === ArbeidsaktivitetType.arbeidstaker && arbeidsaktivitet.erUkjentArbeidsforhold) {
        return endringer;
    }
    const arbeidsuker = getArbeidsukerIArbeidsaktivitet(arbeidsaktivitet, feriedager);
    const cleanedEndringer: ArbeidstidEndringMap = {};
    Object.keys(endringer).forEach((key) => {
        const endring = endringer[key];
        if (!erEndringLikOpprinnelig(endring, arbeidsuker[key])) {
            cleanedEndringer[key] = endring;
        }
    });
    return cleanedEndringer;
};

export const getArbeidsukerIArbeidsaktivitet = (
    arbeidAktvitet: Arbeidsaktivitet,
    feriedager?: FeriedagMap,
): ArbeidsukeMap => {
    const arbeidsukerMap: ArbeidsukeMap = {};
    arbeidAktvitet.perioderMedArbeidstid.forEach(({ arbeidsuker }) => {
        Object.keys(arbeidsuker).forEach((key) => {
            arbeidsukerMap[key] = getArbeidsukeUtenFerie(arbeidsuker[key], feriedager);
        });
    });
    return arbeidsukerMap;
};

export const getAktiviteterSomSkalEndres = (arbeidsaktiviteter: Arbeidsaktiviteter): Arbeidsaktivitet[] => {
    const { arbeidstakerAktiviteter, frilanser, selvstendigNæringsdrivende } = arbeidsaktiviteter;
    const aktiviteter: Arbeidsaktivitet[] = [...arbeidstakerAktiviteter];
    if (frilanser !== undefined) {
        aktiviteter.push({ ...frilanser });
    }
    if (selvstendigNæringsdrivende !== undefined) {
        aktiviteter.push({ ...selvstendigNæringsdrivende });
    }
    return aktiviteter;
};

export const validateUkjentArbeidsaktivitetArbeidstid = (
    arbeidsaktivitet: ArbeidsaktivitetArbeidstaker,
    endringer: ArbeidstidEndringMap = {},
    arbeiderIPeriodenSvar?: ArbeiderIPeriodenSvar,
): IntlErrorObject | undefined => {
    const manglendePeriode: ISODateRange[] = [];
    arbeidsaktivitet.perioderMedArbeidstid.forEach((periode) => {
        Object.keys(periode.arbeidsuker).forEach((key) => {
            const endring = endringer[key];
            if (!endring && arbeiderIPeriodenSvar === ArbeiderIPeriodenSvar.redusert) {
                manglendePeriode.push(key);
            }
        });
    });
    return manglendePeriode.length > 0
        ? {
              key: 'arbeidstid.faktisk.mangler',
              keepKeyUnaltered: true,
              values: {
                  navn: arbeidsaktivitet.arbeidsgiver.navn,
              },
          }
        : undefined;
};

export const getUkjentArbeidsaktivitetArbeidstidValidator = (
    arbeidsaktivitet: Arbeidsaktivitet,
    endringer?: ArbeidstidEndringMap,
    arbeiderIPerioden?: ArbeiderIPeriodenSvar,
) => {
    if (
        arbeidsaktivitet.type === ArbeidsaktivitetType.arbeidstaker &&
        arbeidsaktivitet.erUkjentArbeidsforhold === true
    ) {
        return () => validateUkjentArbeidsaktivitetArbeidstid(arbeidsaktivitet, endringer, arbeiderIPerioden);
    }
    return undefined;
};
