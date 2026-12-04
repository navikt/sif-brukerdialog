import type { OpptjeningUtland, UtenlandskNæring, Virksomhet } from '@sif/soknad-forms';
import type { ISODate } from '@sif/utils';

export type ArbeidsgiverSøknadsdata = {
    id: string;
    navn: string;
    organisasjonsnummer: string;
    erAnsatt: boolean;
    sluttetFørSøknadsperiode?: boolean;
    timerPerUke?: number;
    ansettelsesperioder?: Array<{
        ansattFom?: ISODate;
        ansattTom?: ISODate;
    }>;
};

export type OmsorgsstønadSøknadsdata = {
    mottarOmsorgsstønad: boolean;
    mottarHelePerioden?: boolean;
    antallTimerIUken?: number;
    startdato?: ISODate;
    sluttdato?: ISODate;
};

export type FosterhjemsgodtgjørelseSøknadsdata = {
    mottarFosterhjemsgodtgjørelse: boolean;
    erFrikjøptFraJobb?: boolean;
    frikjøptBeskrivelse?: string;
    mottarHelePerioden?: boolean;
    startdato?: ISODate;
    sluttdato?: ISODate;
};

export type FrilansSøknadsdata = {
    harInntektSomFrilanser: boolean;
    type?: 'FRILANS' | 'FRILANS_HONORAR' | 'HONORAR';
    misterHonorar?: boolean;
    startetFørSisteTreHeleMåneder?: boolean;
    startdato?: ISODate;
    jobberFortsattSomFrilans?: boolean;
    sluttdato?: ISODate;
    timerPerUke?: number;
};

export type SelvstendigSøknadsdata = {
    harInntektSomSelvstendig: boolean;
    harFlereVirksomheter?: boolean;
    virksomhet?: Virksomhet;
    timerPerUke?: number;
};

export type ArbeidssituasjonSøknadsdata = {
    arbeidsgivere: ArbeidsgiverSøknadsdata[];
    frilans: FrilansSøknadsdata;
    selvstendig: SelvstendigSøknadsdata;
    omsorgsstønad: OmsorgsstønadSøknadsdata;
    fosterhjemsgodtgjørelse: FosterhjemsgodtgjørelseSøknadsdata;
    opptjeningIUtlandet: OpptjeningUtland[];
    utenlandskNæring: UtenlandskNæring[];
    harVærtEllerErVernepliktig?: boolean;
};
