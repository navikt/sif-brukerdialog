import type {
    Enkeltdato,
    Ferieuttak,
    Kursdag,
    Kursmodus,
    Kursperiode,
    KursSøknadsdata,
    Utenlandsopphold,
} from '@app/types/Soknadsdata';
import { YesOrNo } from '@sif/rhf';

export type { Enkeltdato, Ferieuttak, Kursdag, Kursmodus, Kursperiode, KursSøknadsdata, Utenlandsopphold };

export interface KursFormValues {
    kursholder: string;
    modus?: Kursmodus;
    kursperioder: Array<Partial<Pick<Kursperiode, 'id' | 'fraOgMed' | 'tilOgMed'>>>;
    kursdager: Array<Partial<Pick<Kursdag, 'id' | 'dato'>>>;
    reiserUtenforKursdager: YesOrNo;
    reisedager: Enkeltdato[];
    reisedagerBeskrivelse: string;
    skalTaUtFerieIPerioden: YesOrNo;
    ferieuttak: Ferieuttak[];
    skalOppholdeSegIUtlandetIPerioden: YesOrNo;
    utenlandsoppholdIPerioden: Utenlandsopphold[];
}

export const initialKursFormValues: KursFormValues = {
    kursholder: '',
    modus: undefined,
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
