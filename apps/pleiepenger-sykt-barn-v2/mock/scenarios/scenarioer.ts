import {
    ingenBarnProfil,
    standardProfilMedArbeidsgiver,
    standardProfilMedArbeidsgiverOgFrilansoppdrag,
} from '@sif/api/mock-data';

import { ScenarioData, ScenarioType } from './types';

const scenarioData: Record<ScenarioType, ScenarioData> = {
    [ScenarioType.default]: {
        ...standardProfilMedArbeidsgiver,
        mellomlagring: undefined,
    },
    [ScenarioType.defaultMedFrilansoppdrag]: {
        ...standardProfilMedArbeidsgiverOgFrilansoppdrag,
        mellomlagring: undefined,
    },
    [ScenarioType.ingenRegistrerteBarn]: {
        ...ingenBarnProfil,
        mellomlagring: undefined,
    },
};

export const getScenarioMockData = (scenario: ScenarioType): ScenarioData => structuredClone(scenarioData[scenario]);
