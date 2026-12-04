import type { BostedUtland } from '@sif/soknad-forms';

export type MedlemskapSøknadsdata = {
    harBoddIUtlandetSiste12Mnd: boolean;
    utenlandsoppholdSiste12Mnd: BostedUtland[];
    skalBoIUtlandetNeste12Mnd: boolean;
    utenlandsoppholdNeste12Mnd: BostedUtland[];
};
