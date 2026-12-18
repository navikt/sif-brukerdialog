import type { StepDefinition } from '@sif/soknad-app';

import type { Søknadsdata } from '../types/Soknadsdata';
import { SøknadStepId } from '../types/SoknadStepId';

export const søknadStepConfig: Record<SøknadStepId, StepDefinition<Søknadsdata>> = {
    [SøknadStepId.OM_ANNEN_FORELDER]: {
        route: 'om-annen-forelder',
        isCompleted: (data) => data[SøknadStepId.OM_ANNEN_FORELDER] !== undefined,
    },
    [SøknadStepId.ANNEN_FORELDERS_SITUASJON]: {
        route: 'situasjonen-deres',
        isCompleted: (data) => data[SøknadStepId.ANNEN_FORELDERS_SITUASJON] !== undefined,
    },
    [SøknadStepId.OM_BARNA]: {
        route: 'om-barna',
        isCompleted: (data) => data[SøknadStepId.OM_BARNA] !== undefined,
    },
    [SøknadStepId.OPPSUMMERING]: {
        route: 'oppsummering',
    },
};

export const søknadStepOrder: SøknadStepId[] = [
    SøknadStepId.OM_ANNEN_FORELDER,
    SøknadStepId.ANNEN_FORELDERS_SITUASJON,
    SøknadStepId.OM_BARNA,
    SøknadStepId.OPPSUMMERING,
];
