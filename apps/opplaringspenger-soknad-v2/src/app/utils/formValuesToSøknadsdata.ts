import type { FormValuesToSøknadsdata } from '@sif/soknad-app';
import { useCallback } from 'react';

import { useAppContext } from '../context/AppContext';
import { toArbeidssituasjonSøknadsdata } from '../steps/arbeidssituasjon';
import type { ArbeidssituasjonFormValues } from '../steps/arbeidssituasjon/types';
import { toArbeidstidSøknadsdata } from '../steps/arbeidstid/arbeidstidStegUtils';
import type { ArbeidstidFormValues } from '../steps/arbeidstid/types';
import type { KursFormValues } from '../steps/kurs/types';
import { toKursSøknadsdata } from '../steps/kurs/utils';
import { type LegeerklæringFormValues, toLegeerklæringSøknadsdata } from '../steps/legeerklæring';
import { toMedlemskapSøknadsdata } from '../steps/medlemskap';
import type { MedlemskapFormValues } from '../steps/medlemskap/types';
import { toOmBarnetSøknadsdata } from '../steps/om-barnet/omBarnetStegUtils';
import type { OmBarnetFormValues } from '../steps/om-barnet/types';
import { SøknadStepId } from '../types/SoknadStepId';

export const useFormValuesToSøknadsdata = (): FormValuesToSøknadsdata => {
    const { registrerteBarn, institusjoner } = useAppContext();

    return useCallback(
        (stepId, formValues) => {
            switch (stepId) {
                case SøknadStepId.OM_BARNET:
                    return toOmBarnetSøknadsdata(formValues as unknown as OmBarnetFormValues, registrerteBarn);
                case SøknadStepId.KURS:
                    return toKursSøknadsdata(formValues as unknown as KursFormValues, institusjoner);
                case SøknadStepId.ARBEIDSSITUASJON: {
                    const values = formValues as unknown as ArbeidssituasjonFormValues;
                    const { grunnlagForKonsistenssjekk } = values;
                    return grunnlagForKonsistenssjekk
                        ? toArbeidssituasjonSøknadsdata(
                              values,
                              grunnlagForKonsistenssjekk.periode,
                              grunnlagForKonsistenssjekk.locale,
                          )
                        : undefined;
                }
                case SøknadStepId.ARBEIDSTID: {
                    const values = formValues as unknown as ArbeidstidFormValues;
                    return values.context
                        ? toArbeidstidSøknadsdata(values, values.context.aktiviteter, values.context.søknadsdatoer)
                        : undefined;
                }
                case SøknadStepId.MEDLEMSKAP:
                    return toMedlemskapSøknadsdata(formValues as unknown as MedlemskapFormValues);
                case SøknadStepId.LEGEERKLÆRING:
                    return toLegeerklæringSøknadsdata(formValues as unknown as LegeerklæringFormValues);
                default:
                    return undefined;
            }
        },
        [registrerteBarn, institusjoner],
    );
};
