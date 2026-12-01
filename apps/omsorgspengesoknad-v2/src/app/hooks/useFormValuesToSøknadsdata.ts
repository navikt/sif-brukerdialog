import type { FormValuesToSøknadsdata } from '@sif/soknad-app';
import { useCallback } from 'react';

import { useAppContext } from '../context/AppContext';
import {
    DeltBostedFormValues,
    toSøknadsdata as toDeltBostedSøknadsdata,
} from '../steps/delt-bosted/deltBostedStegUtils';
import {
    LegeerklæringFormValues,
    toSøknadsdata as toLegeerklæringSøknadsdata,
} from '../steps/legeerklæring/legeerklæringStegUtils';
import { toOmBarnetSøknadsdata } from '../steps/om-barnet/omBarnetStegUtils';
import { OmBarnetFormValues } from '../steps/om-barnet/types';
import { SøknadStepId } from '../types/SoknadStepId';

export const useFormValuesToSøknadsdata = (): FormValuesToSøknadsdata => {
    const { barn } = useAppContext();

    return useCallback(
        (stepId, formValues) => {
            switch (stepId) {
                case SøknadStepId.OM_BARNET:
                    return toOmBarnetSøknadsdata(formValues as unknown as OmBarnetFormValues, barn);
                case SøknadStepId.LEGEERKLÆRING:
                    return toLegeerklæringSøknadsdata(formValues as unknown as LegeerklæringFormValues);
                case SøknadStepId.DELT_BOSTED:
                    return toDeltBostedSøknadsdata(formValues as unknown as DeltBostedFormValues);
                default:
                    return undefined;
            }
        },
        [barn],
    );
};
