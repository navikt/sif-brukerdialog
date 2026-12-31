import type {
    Enkeltdato,
    Kursdag,
    Kursmodus,
    Kursperiode,
    KursSøknadsdata,
    Utenlandsopphold,
} from '@app/types/Soknadsdata';
import { YesOrNo } from '@sif/rhf';
import type { Ferieuttak } from '@sif/soknad-forms';

export type { Enkeltdato, Ferieuttak, Kursdag, Kursmodus, Kursperiode, KursSøknadsdata, Utenlandsopphold };

export interface UtenlandsoppholdFormValue extends Utenlandsopphold {
    id: string;
}

export interface KursFormValues {
    kursholder: string;
    enkeltdagEllerPeriode?: Kursmodus;
    kursperioder: Array<Partial<Pick<Kursperiode, 'id' | 'fraOgMed' | 'tilOgMed'>>>;
    kursdager: Array<Partial<Pick<Kursdag, 'id' | 'dato'>>>;
    reiserUtenforKursdager: YesOrNo;
    reisedager: Enkeltdato[];
    reisedagerBeskrivelse: string;
    skalTaUtFerieIPerioden: YesOrNo;
    ferieuttak: Ferieuttak[];
    skalOppholdeSegIUtlandetIPerioden: YesOrNo;
    utenlandsoppholdIPerioden: UtenlandsoppholdFormValue[];
}

export const initialKursFormValues: KursFormValues = {
    kursholder: '',
    enkeltdagEllerPeriode: undefined,
    kursperioder: [{}],
    kursdager: [{}],
    reiserUtenforKursdager: YesOrNo.UNANSWERED,
    reisedager: [],
    reisedagerBeskrivelse: '',
    skalTaUtFerieIPerioden: YesOrNo.UNANSWERED,
    ferieuttak: [],
    skalOppholdeSegIUtlandetIPerioden: YesOrNo.UNANSWERED,
    utenlandsoppholdIPerioden: [],
};
