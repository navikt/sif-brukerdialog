import { erFaktiskArbeidstidEndret } from '@app/utils/arbeidsukeUtils';

import { ArbeidstidUkerItem } from './types/ArbeidstidUkerItem';

export const erArbeidstidUkeItemEndret = (uke: ArbeidstidUkerItem): boolean =>
    uke.endret !== undefined && erFaktiskArbeidstidEndret(uke.opprinnelig, uke.endret.faktisk);
