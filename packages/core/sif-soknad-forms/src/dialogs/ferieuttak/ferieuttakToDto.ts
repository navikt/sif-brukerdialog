import type { FerieuttakDTO } from '@sif/api/k9-brukerdialog-prosessering';

import type { Ferieuttak } from './types';

export const ferieuttakToDto = (ferieuttak: Ferieuttak[]): FerieuttakDTO[] =>
    ferieuttak.map(({ from, to }) => ({ fraOgMed: from, tilOgMed: to }));
