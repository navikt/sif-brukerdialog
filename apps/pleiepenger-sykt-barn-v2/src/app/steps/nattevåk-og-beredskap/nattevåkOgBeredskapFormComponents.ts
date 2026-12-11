import { createSifFormComponents } from '@sif/rhf';

import type { NattevåkOgBeredskapFormValues } from './types';

export const { Textarea, YesOrNoQuestion } = createSifFormComponents<NattevåkOgBeredskapFormValues>();
