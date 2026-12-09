import type { OpptjeningUtland, UtenlandskNæring, Virksomhet } from '@sif/soknad-forms';
import type { Duration, ISODate } from '@sif/utils';

export type ArbeidsgiverSøknadsdata = {
    id: string;
    navn: string;
    organisasjonsnummer: string;
    erAnsatt: boolean;
    sluttetFørSøknadsperiode?: boolean;
    timerPerUke?: Duration;
    ansettelsesperioder?: Array<{
        ansattFom?: ISODate;
        ansattTom?: ISODate;
    }>;
};

export type OmsorgsstønadSøknadsdata = {
    mottarOmsorgsstønad: boolean;
    mottarHelePerioden?: boolean;
    antallTimerIUken?: Duration;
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
    timerPerUke?: Duration;
};

export type SelvstendigSøknadsdata = {
    harInntektSomSelvstendig: boolean;
    harFlereVirksomheter?: boolean;
    virksomhet?: Virksomhet;
    timerPerUke?: Duration;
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
