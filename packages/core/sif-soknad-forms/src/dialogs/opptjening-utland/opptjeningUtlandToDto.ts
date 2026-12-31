import type { OpptjeningIUtlandetDTO } from '@sif/api/k9-brukerdialog-prosessering';
import { getCountryName } from '@sif/utils';

import type { OpptjeningUtland } from './types';

export const opptjeningUtlandToDto = (
    { fom, tom, landkode, navn, opptjeningType }: OpptjeningUtland,
    locale: string,
): OpptjeningIUtlandetDTO => ({
    fraOgMed: fom,
    tilOgMed: tom,
    land: { landkode, landnavn: getCountryName(landkode, locale) },
    navn,
    opptjeningType,
});
