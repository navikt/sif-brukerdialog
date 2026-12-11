import type { OpptjeningUtland, UtenlandskNæring, Virksomhet } from '@sif/soknad-forms';
import type { ISODate, ISODuration } from '@sif/utils';

export type ArbeidsgiverSøknadsdata = {
    id: string;
    navn: string;
    organisasjonsnummer: string;
    erAnsatt: boolean;
    sluttetFørSøknadsperiode?: boolean;
    timerPerUke?: ISODuration;
    ansettelsesperioder?: Array<{
        ansattFom?: ISODate;
        ansattTom?: ISODate;
    }>;
};

export type OmsorgsstønadSøknadsdata = {
    mottarOmsorgsstønad: boolean;
    mottarHelePerioden?: boolean;
    antallTimerIUken?: ISODuration;
    starterUndeveis?: boolean;
    startdato?: ISODate;
    slutterUnderveis?: boolean;
    sluttdato?: ISODate;
};

export type FosterhjemsgodtgjørelseSøknadsdata = {
    mottarFosterhjemsgodtgjørelse: boolean;
    erFrikjøptFraJobb?: boolean;
    frikjøptBeskrivelse?: string;
    mottarHelePerioden?: boolean;
    starterUndeveis?: boolean;
    startdato?: ISODate;
    slutterUnderveis?: boolean;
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
    timerPerUke?: ISODuration;
};

export type SelvstendigSøknadsdata = {
    harInntektSomSelvstendig: boolean;
    harFlereVirksomheter?: boolean;
    virksomhet?: Virksomhet;
    timerPerUke?: ISODuration;
};

export type ArbeidssituasjonSøknadsdata = {
    arbeidsgivere: ArbeidsgiverSøknadsdata[];
    frilans: FrilansSøknadsdata;
    selvstendig: SelvstendigSøknadsdata;
    omsorgsstønad: OmsorgsstønadSøknadsdata;
    fosterhjemsgodtgjørelse: FosterhjemsgodtgjørelseSøknadsdata;
    harOpptjeningIUtlandet?: boolean;
    opptjeningIUtlandet: OpptjeningUtland[];
    harUtenlandskNæring?: boolean;
    utenlandskNæring: UtenlandskNæring[];
    harVærtEllerErVernepliktig?: boolean;
};
