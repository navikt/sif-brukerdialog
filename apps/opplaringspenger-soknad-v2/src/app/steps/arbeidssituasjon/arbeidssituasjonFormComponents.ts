import { createSifFormComponents } from '@sif/rhf';

import type { ArbeidssituasjonFormValues } from './types';

export const { Datepicker, TimeInput, YesOrNoQuestion } = createSifFormComponents<ArbeidssituasjonFormValues>();
