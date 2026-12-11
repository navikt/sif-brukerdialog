import type { YesOrNo } from '@sif/rhf';
import type { Duration, ISODate, ISODateRange } from '@sif/utils';

export enum ArbeiderIPeriodenSvar {
    heltFravær = 'heltFravær',
    redusert = 'redusert',
    somVanlig = 'somVanlig',
}

type ArbeidsforholdType = 'ANSATT' | 'FRILANSER' | 'SELVSTENDIG';

export type Periode = {
    fraOgMed: ISODate;
    tilOgMed: ISODate;
};

export type ArbeidstidAktivitet = {
    id: string;
    type: ArbeidsforholdType;
    periode: Periode;
    normalarbeidstid: Duration;
    /** Sti til aktivitetens verdier i ArbeidstidFormValues */
    fieldPrefix: `ansatt_arbeidsforhold.${number}` | 'frilans' | 'selvstendig';
    arbeidsgiverNavn?: string;
    frilanstype?: 'FRILANS' | 'FRILANS_HONORAR' | 'HONORAR';
};

export type ArbeidsukeInfo = {
    key: ISODateRange;
    ukenummer: number;
    fraOgMed: ISODate;
    tilOgMed: ISODate;
    arbeidsdagerTilOgMed: ISODate;
    antallArbeidsdager: number;
};

type ArbeidsukeFormValue = {
    snittTimerPerUke?: Duration;
};

type ArbeidsukerFormValues = Partial<Record<ISODateRange, ArbeidsukeFormValue>>;

export type ArbeidIPeriodeFormValues = {
    arbeiderIPerioden?: ArbeiderIPeriodenSvar;
    erLiktHverUke?: YesOrNo;
    snittTimerPerUke?: Duration;
    arbeidsuker?: ArbeidsukerFormValues;
};

/**
 * Perioden lagres i skjemaverdiene fordi konsistenssjekken bare får skjemaverdiene
 * og må kunne gjenskape arbeidsukene uten tilgang til søknadsdata.
 */
type AktivitetFormValue = {
    arbeidIPeriode?: ArbeidIPeriodeFormValues;
    periode?: Periode;
};

type AnsattArbeidstidFormValue = AktivitetFormValue & {
    arbeidsgiverId: string;
};

export interface ArbeidstidFormValues {
    ansatt_arbeidsforhold?: AnsattArbeidstidFormValue[];
    frilans?: AktivitetFormValue;
    selvstendig?: AktivitetFormValue;
}
