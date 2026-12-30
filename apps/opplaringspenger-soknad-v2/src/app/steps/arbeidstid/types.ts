import type { JobberIPeriodeSvar, Periode } from '@app/types/Soknadsdata';
import type { Duration, ISODate } from '@sif/utils';

export type ArbeidstidAktivitet = {
    id: string;
    normalarbeidstid: number;
    /** Del av søknadsperioden aktiviteten gjelder for. Mangler når hele perioden gjelder. */
    periode?: Periode;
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
        søknadsdatoer: ISODate[];
    };
    ansattArbeidstid?: ArbeidstidAktivitetFormValue[];
    frilansArbeidstid?: ArbeidstidAktivitetFormValue;
    selvstendigArbeidstid?: ArbeidstidAktivitetFormValue;
}
