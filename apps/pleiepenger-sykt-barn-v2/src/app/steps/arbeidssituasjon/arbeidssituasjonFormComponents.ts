import { createSifFormComponents } from '@sif/rhf';

import { ArbeidssituasjonFormValues } from './types';
export const { Datepicker, NumberInput, RadioGroup, Textarea, YesOrNoQuestion } =
    createSifFormComponents<ArbeidssituasjonFormValues>();
