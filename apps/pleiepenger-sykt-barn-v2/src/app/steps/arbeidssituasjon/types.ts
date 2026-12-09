import type { YesOrNo } from '@sif/rhf';
import type { OpptjeningUtland, UtenlandskNæring, Virksomhet } from '@sif/soknad-forms';
import type { Duration, ISODate } from '@sif/utils';

export enum Frilanstype {
    FRILANS = 'FRILANS',
    FRILANS_HONORAR = 'FRILANS_HONORAR',
    HONORAR = 'HONORAR',
}

export type AnsattFormValue = {
    id: string;
    navn: string;
    organisasjonsnummer: string;
    erAnsatt?: YesOrNo;
    sluttetFørSøknadsperiode?: YesOrNo;
    timerPerUke?: Duration;
    ansettelsesperioder?: Ansettelsesperiode[];
};

export type RegistrertFrilansoppdrag = {
    id: string;
    navn: string;
    ansattFom?: ISODate;
    ansattTom?: ISODate;
};

export type Ansettelsesperiode = {
    ansattFom?: ISODate;
    ansattTom?: ISODate;
};

export type FrilansFormValue = {
    harHattInntektSomFrilanser?: YesOrNo;
    frilanstype?: Frilanstype;
    misterHonorar?: YesOrNo;
    startetFørSisteTreHeleMåneder?: YesOrNo;
    startdato?: ISODate;
    erFortsattFrilanser?: YesOrNo;
    sluttdato?: ISODate;
    timerPerUke?: Duration;
};

export type OmsorgsstønadFormValue = {
    mottarOmsorgsstønad?: YesOrNo;
    mottarOmsorgsstønadIHelePerioden?: YesOrNo;
    starterUndeveis?: YesOrNo;
    startdato?: ISODate;
    slutterUnderveis?: YesOrNo;
    sluttdato?: ISODate;
    antallTimer?: Duration;
};

export type FosterhjemsgodtgjørelseFormValue = {
    mottarFosterhjemsgodtgjørelse?: YesOrNo;
    erFrikjøptFraJobb?: YesOrNo;
    frikjøptBeskrivelse?: string;
    mottarFosterhjemsgodtgjørelseIHelePerioden?: YesOrNo;
    starterUndeveis?: YesOrNo;
    startdato?: ISODate;
    slutterUnderveis?: YesOrNo;
    sluttdato?: ISODate;
};

export interface ArbeidssituasjonFormValues {
    ansatt_arbeidsforhold?: AnsattFormValue[];
    frilansoppdrag?: RegistrertFrilansoppdrag[];
    frilans?: FrilansFormValue;
    omsorgsstønad?: OmsorgsstønadFormValue;
    fosterhjemsgodtgjørelse?: FosterhjemsgodtgjørelseFormValue;
    selvstendig?: {
        harHattInntektSomSN?: YesOrNo;
        harFlereVirksomheter?: YesOrNo;
        virksomhet?: Virksomhet;
        timerPerUke?: Duration;
    };
    harOpptjeningUtland?: YesOrNo;
    opptjeningUtland?: OpptjeningUtland[];
    harUtenlandskNæring?: YesOrNo;
    utenlandskNæring?: UtenlandskNæring[];
    harVærtEllerErVernepliktig?: YesOrNo;
}
