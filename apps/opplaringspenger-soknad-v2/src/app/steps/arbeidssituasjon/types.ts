import type { Arbeidsgiver } from '@app/types/Soknadsdata';
import type { YesOrNo } from '@sif/rhf';
import type {
    OpptjeningUtland as OpptjeningUtlandForm,
    UtenlandskNæring as UtenlandskNæringForm,
    Virksomhet,
} from '@sif/soknad-forms';
import type { Duration, ISODate } from '@sif/utils';

export type AnsattFormValue = {
    arbeidsgiver: Arbeidsgiver;
    erAnsatt?: YesOrNo;
    jobberNormaltTimer?: Duration;
};

export type FrilansFormValue = {
    harHattInntektSomFrilanser?: YesOrNo;
    startdato?: ISODate;
    jobberFortsattSomFrilans?: YesOrNo;
    sluttdato?: ISODate;
    jobberNormaltTimer?: Duration;
};

export type SelvstendigFormValue = {
    harHattInntektSomSN?: YesOrNo;
    harFlereVirksomheter?: YesOrNo;
    virksomhet?: Virksomhet;
    jobberNormaltTimer?: Duration;
};

export interface ArbeidssituasjonFormValues {
    grunnlagForKonsistenssjekk?: {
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
