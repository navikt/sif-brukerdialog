import type { YesOrNo } from '@sif/rhf';
import type { OpptjeningUtland, UtenlandskNæring, Virksomhet } from '@sif/soknad-forms';
import type { ISODate } from '@sif/utils';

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
    timerPerUke?: string;
    ansettelsesperioder?: Ansettelsesperiode[];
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
    timerPerUke?: string;
};

export type OmsorgsstønadFormValue = {
    mottarOmsorgsstønad?: YesOrNo;
    mottarOmsorgsstønadIHelePerioden?: YesOrNo;
    starterUndeveis?: YesOrNo;
    startdato?: ISODate;
    slutterUnderveis?: YesOrNo;
    sluttdato?: ISODate;
    antallTimer?: string;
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
    frilansoppdrag?: Array<{ id: string; navn: string }>;
    frilans?: FrilansFormValue;
    omsorgsstønad?: OmsorgsstønadFormValue;
    fosterhjemsgodtgjørelse?: FosterhjemsgodtgjørelseFormValue;
    selvstendig?: {
        harHattInntektSomSN?: YesOrNo;
        harFlereVirksomheter?: YesOrNo;
        virksomhet?: Virksomhet;
        timerPerUke?: string;
    };
    harOpptjeningUtland?: YesOrNo;
    opptjeningUtland?: OpptjeningUtland[];
    harUtenlandskNæring?: YesOrNo;
    utenlandskNæring?: UtenlandskNæring[];
    harVærtEllerErVernepliktig?: YesOrNo;
}
