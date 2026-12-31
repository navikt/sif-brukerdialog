import { YesOrNo } from '@sif/rhf';
import type { ISODate } from '@sif/utils';

import { BostedUtland } from '../../dialogs/bosted-utland';

export interface MedlemskapFormValues {
    harBoddUtenforNorgeSiste12Mnd?: YesOrNo;
    utenlandsoppholdSiste12Mnd?: BostedUtland[];
    skalBoUtenforNorgeNeste12Mnd?: YesOrNo;
    utenlandsoppholdNeste12Mnd?: BostedUtland[];
}

export interface MedlemskapSøknadsdata {
    harBoddIUtlandetSiste12Mnd: boolean;
    utenlandsoppholdSiste12Mnd: BostedUtland[];
    skalBoIUtlandetNeste12Mnd: boolean;
    utenlandsoppholdNeste12Mnd: BostedUtland[];
}

export interface MedlemskapSummaryUtenlandsopphold {
    fraOgMed: ISODate;
    tilOgMed: ISODate;
    landkode: string;
    landnavn: string;
}

export interface MedlemskapSummaryData {
    harBoddIUtlandetSiste12Mnd?: boolean;
    utenlandsoppholdSiste12Mnd: MedlemskapSummaryUtenlandsopphold[];
    skalBoIUtlandetNeste12Mnd?: boolean;
    utenlandsoppholdNeste12Mnd: MedlemskapSummaryUtenlandsopphold[];
}
