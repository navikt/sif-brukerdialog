import type { MedlemskapDTO } from '@sif/api/k9-brukerdialog-prosessering';

import type { BostedUtland } from '../../dialogs/bosted-utland';
import type { MedlemskapSøknadsdata } from './types';

const toBosted = ({ periode, landkode, landnavn }: BostedUtland) => ({
    fraOgMed: periode.from,
    tilOgMed: periode.to,
    landkode,
    landnavn,
});

export const medlemskapToDto = (data: MedlemskapSøknadsdata): MedlemskapDTO => ({
    harBoddIUtlandetSiste12Mnd: data.harBoddIUtlandetSiste12Mnd,
    skalBoIUtlandetNeste12Mnd: data.skalBoIUtlandetNeste12Mnd,
    utenlandsoppholdSiste12Mnd: data.utenlandsoppholdSiste12Mnd.map(toBosted),
    utenlandsoppholdNeste12Mnd: data.utenlandsoppholdNeste12Mnd.map(toBosted),
});
