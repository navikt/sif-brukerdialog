import { YesOrNo } from '@sif/rhf';

import { BostedUtland } from '../../dialogs/bosted-utland';

export interface MedlemskapFormValues {
    harBoddUtenforNorgeSiste12Mnd?: YesOrNo;
    utenlandsoppholdSiste12Mnd?: BostedUtland[];
    skalBoUtenforNorgeNeste12Mnd?: YesOrNo;
    utenlandsoppholdNeste12Mnd?: BostedUtland[];
}

export interface MedlemskapSummaryUtenlandsopphold {
    fraOgMed: string;
    tilOgMed: string;
    landkode: string;
    landnavn: string;
}

export interface MedlemskapSummaryData {
    harBoddIUtlandetSiste12Mnd?: boolean;
    utenlandsoppholdSiste12Mnd: MedlemskapSummaryUtenlandsopphold[];
    skalBoIUtlandetNeste12Mnd?: boolean;
    utenlandsoppholdNeste12Mnd: MedlemskapSummaryUtenlandsopphold[];
}
