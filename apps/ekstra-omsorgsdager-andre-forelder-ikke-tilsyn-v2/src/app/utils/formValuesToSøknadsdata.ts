import type { FormValuesToSøknadsdata } from '@sif/soknad-app';

import { toAnnenForeldersSituasjonSøknadsdata } from '../steps/annen-forelders-situasjon/annenForeldersSituasjonStegUtils';
import type { AnnenForeldersSituasjonFormValues } from '../steps/annen-forelders-situasjon/types';
import { toOmAnnenForelderSøknadsdata } from '../steps/om-annen-forelder/omAnnenForelderStegUtils';
import type { OmAnnenForelderFormValues } from '../steps/om-annen-forelder/types';
import { toOmBarnaSøknadsdata } from '../steps/om-barna/omBarnaStegUtils';
import type { OmBarnaFormValues } from '../steps/om-barna/types';
import { SøknadStepId } from '../types/SoknadStepId';

export const formValuesToSøknadsdata: FormValuesToSøknadsdata = (stepId, formValues) => {
    switch (stepId) {
        case SøknadStepId.OM_ANNEN_FORELDER:
            return toOmAnnenForelderSøknadsdata(formValues as unknown as OmAnnenForelderFormValues);
        case SøknadStepId.ANNEN_FORELDERS_SITUASJON:
            return toAnnenForeldersSituasjonSøknadsdata(formValues as unknown as AnnenForeldersSituasjonFormValues);
        case SøknadStepId.OM_BARNA:
            return toOmBarnaSøknadsdata(formValues as unknown as OmBarnaFormValues);
        default:
            return undefined;
    }
};
