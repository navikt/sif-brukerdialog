import { zBarnOppslag, zSøker } from '@sif/k9-brukerdialog-prosessering-api';
import { z } from 'zod';

export enum ScenarioType {
    default = 'default',
    ingenRegistrerteBarn = 'ingenRegistrerteBarn',
    initialDataFeiler = 'initialDataFeiler',
}

export interface ScenarioData {
    søker: z.infer<typeof zSøker>;
    barn: { barn: Array<z.infer<typeof zBarnOppslag>> };
    mellomlagring?: Record<string, unknown>;
    initialDataFeiler?: boolean;
}
