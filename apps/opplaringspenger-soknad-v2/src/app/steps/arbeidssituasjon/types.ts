import type { Arbeidsgiver, OpptjeningUtland, UtenlandskNæring } from '@app/types/Soknadsdata';
import type { YesOrNo } from '@sif/rhf';
import type {
    OpptjeningUtland as OpptjeningUtlandForm,
    UtenlandskNæring as UtenlandskNæringForm,
    Virksomhet,
} from '@sif/soknad-forms';

export type AnsattFormValue = {
    arbeidsgiver: Arbeidsgiver;
    erAnsatt?: YesOrNo;
    jobberNormaltTimer?: string;
};

export type FrilansFormValue = {
    harHattInntektSomFrilanser?: YesOrNo;
    startdato?: string;
    jobberFortsattSomFrilans?: YesOrNo;
    sluttdato?: string;
    jobberNormaltTimer?: string;
};

export type SelvstendigFormValue = {
    harHattInntektSomSN?: YesOrNo;
    harFlereVirksomheter?: YesOrNo;
    virksomhet?: Virksomhet;
    jobberNormaltTimer?: string;
};

export interface ArbeidssituasjonFormValues {
    context?: {
        periode: { fraOgMed: string; tilOgMed: string };
        locale: string;
    };
    ansatt_arbeidsforhold?: AnsattFormValue[];
    frilansoppdrag?: Arbeidsgiver[];
    frilans?: FrilansFormValue;
    selvstendig?: SelvstendigFormValue;
    harVærtEllerErVernepliktig?: YesOrNo;
    harOpptjeningUtland?: YesOrNo;
    opptjeningUtland?: OpptjeningUtlandForm[];
    harUtenlandskNæring?: YesOrNo;
    utenlandskNæring?: UtenlandskNæringForm[];
}

export type OpptjeningUtlandSøknadsdata = OpptjeningUtland;
export type UtenlandskNæringSøknadsdata = UtenlandskNæring;
