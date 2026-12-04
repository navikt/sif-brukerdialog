import {
    ArbeiderIPeriodenSvar,
    Arbeidsaktivitet,
    ArbeidsaktivitetArbeidstaker,
    Arbeidsaktiviteter,
    ArbeidsaktivitetType,
    ArbeidstidArbeidsaktivitetMap,
    ArbeidstidEndringMap,
    ArbeidstidSøknadsdata,
    ArbeidsukeMap,
    Søknadsdata,
} from '@app/types';
import { beregnEndretArbeidstidForUke, getArbeidsukeUtenFerie } from '@app/utils';
import { IntlErrorObject } from '@navikt/sif-common-formik-ds';
import { durationsAreEqual, ISODateRange } from '@navikt/sif-common-utils';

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
            if (
                endringer &&
                (Object.keys(endringer).length > 0 || aktivitet.arbeiderIPerioden === ArbeiderIPeriodenSvar.redusert)
            ) {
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

export const cleanupArbeidsaktivitetEndringer = (
    endringer: ArbeidstidEndringMap,
    arbeidsaktivitet: Arbeidsaktivitet,
    feriedager?: FeriedagMap,
): ArbeidstidEndringMap => {
    const arbeidsuker = getArbeidsukerIArbeidsaktivitet(arbeidsaktivitet, feriedager);
    const cleanedEndringer: ArbeidstidEndringMap = {};
    Object.keys(endringer).forEach((key) => {
        const endring = endringer[key];
        const opprinnelig = arbeidsuker[key];
        if (opprinnelig.antallDagerMedArbeidstid === 0) {
            return;
        }
        const endretArbeidstid = beregnEndretArbeidstidForUke(endring, opprinnelig.antallDagerMedArbeidstid);
        if (!durationsAreEqual(endretArbeidstid, opprinnelig.faktisk?.uke)) {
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
    feriedager?: FeriedagMap,
): IntlErrorObject | undefined => {
    if (arbeiderIPeriodenSvar !== ArbeiderIPeriodenSvar.redusert) {
        return undefined;
    }
    const arbeidsuker = getArbeidsukerIArbeidsaktivitet(arbeidsaktivitet, feriedager);
    const manglendePeriode: ISODateRange[] = Object.keys(arbeidsuker).filter(
        (key) => arbeidsuker[key].antallDagerMedArbeidstid > 0 && !endringer[key],
    );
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
    feriedager?: FeriedagMap,
) => {
    if (
        arbeidsaktivitet.type === ArbeidsaktivitetType.arbeidstaker &&
        arbeidsaktivitet.erUkjentArbeidsforhold === true
    ) {
        return () =>
            validateUkjentArbeidsaktivitetArbeidstid(arbeidsaktivitet, endringer, arbeiderIPerioden, feriedager);
    }
    return undefined;
};
