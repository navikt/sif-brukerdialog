import type { FormValuesToSøknadsdata } from '@sif/soknad-app';

import { toOmOmsorgenForBarnSøknadsdata } from '../steps/om-omsorgen-for-barn/omOmsorgenForBarnStegUtils';
import type { OmOmsorgenForBarnFormValues } from '../steps/om-omsorgen-for-barn/types';
import { toTidspunktForAleneomsorgSøknadsdata } from '../steps/tidspunkt-for-aleneomsorg/tidspunktForAleneomsorgStegUtils';
import type { TidspunktForAleneomsorgFormValues } from '../steps/tidspunkt-for-aleneomsorg/types';
import { SøknadStepId } from '../types/SoknadStepId';

export const formValuesToSøknadsdata: FormValuesToSøknadsdata = (stepId, formValues) => {
    switch (stepId) {
        case SøknadStepId.OM_OMSORGEN_FOR_BARN:
            return toOmOmsorgenForBarnSøknadsdata(formValues as unknown as OmOmsorgenForBarnFormValues);
        case SøknadStepId.TIDSPUNKT_FOR_ALENEOMSORG:
            return toTidspunktForAleneomsorgSøknadsdata(formValues as unknown as TidspunktForAleneomsorgFormValues);
        default:
            return undefined;
    }
};
