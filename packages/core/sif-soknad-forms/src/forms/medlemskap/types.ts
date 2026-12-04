import { YesOrNo } from '@sif/rhf';

import { BostedUtland } from '../../dialogs/bosted-utland';

export interface MedlemskapFormValues {
    harBoddUtenforNorgeSiste12Mnd?: YesOrNo;
    utenlandsoppholdSiste12Mnd?: BostedUtland[];
    skalBoUtenforNorgeNeste12Mnd?: YesOrNo;
    utenlandsoppholdNeste12Mnd?: BostedUtland[];
}
