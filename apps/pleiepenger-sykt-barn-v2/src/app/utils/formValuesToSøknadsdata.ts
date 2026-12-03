import { FormValuesToSøknadsdata } from '@sif/soknad-app';

import { SøknadStepId } from '../types/SoknadStepId';

export const formValuesToSøknadsdata: FormValuesToSøknadsdata = (stepId) => {
    switch (stepId) {
        case SøknadStepId.OPPLYSNINGER_OM_BARNET:
        case SøknadStepId.TIDSROM:
        case SøknadStepId.ARBEIDSSITUASJON:
        case SøknadStepId.ARBEIDSTID:
        case SøknadStepId.OMSORGSTILBUD:
        case SøknadStepId.NATTEVÅK_OG_BEREDSKAP:
        case SøknadStepId.MEDLEMSKAP:
        case SøknadStepId.LEGEERKLÆRING:
            return {};
        default:
            return undefined;
    }
};
