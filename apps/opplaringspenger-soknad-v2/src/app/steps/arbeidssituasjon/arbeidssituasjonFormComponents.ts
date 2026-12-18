import { createSifFormComponents } from '@sif/rhf';

import type { ArbeidssituasjonFormValues } from './types';

export const { Datepicker, NumberInput, YesOrNoQuestion } = createSifFormComponents<ArbeidssituasjonFormValues>();
