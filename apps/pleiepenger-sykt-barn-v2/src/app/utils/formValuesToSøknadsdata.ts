import { RegistrertBarn } from '@sif/api/k9-brukerdialog-prosessering';
import { FormValuesToSøknadsdata } from '@sif/soknad-app';

import { toOmBarnetSøknadsdata } from '../steps/opplysninger-om-barnet/omBarnetStegUtils';
import { OmBarnetFormValues } from '../steps/opplysninger-om-barnet/types';
import { toTidsromSøknadsdata } from '../steps/tidsrom/tidsromStegUtils';
import { TidsromFormValues } from '../steps/tidsrom/types';
import { SøknadStepId } from '../types/SoknadStepId';

export const createFormValuesToSøknadsdata =
    (barn: RegistrertBarn[]): FormValuesToSøknadsdata =>
    (stepId, values) => {
        switch (stepId) {
            case SøknadStepId.OPPLYSNINGER_OM_BARNET:
                return toOmBarnetSøknadsdata(values as OmBarnetFormValues, barn);
            case SøknadStepId.TIDSROM:
                return toTidsromSøknadsdata(values as TidsromFormValues);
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
