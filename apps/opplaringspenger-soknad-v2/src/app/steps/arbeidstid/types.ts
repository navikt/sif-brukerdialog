import type { Duration } from '@sif/utils';

export enum JobberIPeriodeSvar {
    somVanlig = 'SOM_VANLIG',
    redusert = 'REDUSERT',
    heltFravær = 'HELT_FRAVÆR',
}

export type ArbeidstidAktivitet = {
    id: string;
    normalarbeidstid: number;
    /** Del av søknadsperioden aktiviteten gjelder for. Mangler når hele perioden gjelder. */
    periode?: { fraOgMed: string; tilOgMed: string };
    fieldPrefix: `ansattArbeidstid.${number}` | 'frilansArbeidstid' | 'selvstendigArbeidstid';
} & ({ type: 'ANSATT'; navn: string } | { type: 'FRILANSER' | 'SELVSTENDIG'; navn?: never });

export type ArbeidIPeriodeFormValues = {
    jobberIPerioden?: JobberIPeriodeSvar;
    enkeltdager?: Record<string, Duration>;
};

export type ArbeidstidAktivitetFormValue = {
    id: string;
    navn?: string;
    jobberNormaltTimer: number;
    arbeidIPeriode?: ArbeidIPeriodeFormValues;
};

export interface ArbeidstidFormValues {
    context?: {
        aktiviteter: ArbeidstidAktivitet[];
        søknadsdatoer: string[];
    };
    ansattArbeidstid?: ArbeidstidAktivitetFormValue[];
    frilansArbeidstid?: ArbeidstidAktivitetFormValue;
    selvstendigArbeidstid?: ArbeidstidAktivitetFormValue;
}
