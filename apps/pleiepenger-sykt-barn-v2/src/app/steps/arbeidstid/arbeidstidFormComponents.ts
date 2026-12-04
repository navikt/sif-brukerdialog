import { createSifFormComponents } from '@sif/rhf';

import { ArbeidstidFormValues } from './types';

export const { NumberInput, RadioGroup, YesOrNoQuestion } = createSifFormComponents<ArbeidstidFormValues>();
