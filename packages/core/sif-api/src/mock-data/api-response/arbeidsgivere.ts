import { ArbeidsgivereDto } from '@sif/k9-brukerdialog-prosessering-api';

import { frilansoppdragTankeverket } from '../entiteter/frilansoppdrag';
import { arbeidsgivansenAS, norskBedriftAS, vingeFlyfly } from '../entiteter/organisasjoner';

export const arbeidsgivereEnOrgResponse: ArbeidsgivereDto = {
    organisasjoner: [arbeidsgivansenAS],
    frilansoppdrag: [],
};
export const arbeidsgivereEnOrgFrilansoppdragResponse: ArbeidsgivereDto = {
    organisasjoner: [arbeidsgivansenAS],
    frilansoppdrag: [frilansoppdragTankeverket],
};

export const arbeidsgivereToOrgResponse: ArbeidsgivereDto = {
    organisasjoner: [norskBedriftAS, vingeFlyfly],
};

export const arbeidsgivereTomResponse: ArbeidsgivereDto = {
    organisasjoner: [],
};
