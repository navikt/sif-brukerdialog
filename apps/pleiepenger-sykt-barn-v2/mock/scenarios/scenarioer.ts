import { ingenBarnProfil, standardProfil } from '@sif/api/mock-data';

import { ScenarioData, ScenarioType } from './types';

const scenarioData: Record<ScenarioType, ScenarioData> = {
    [ScenarioType.default]: {
        ...standardProfil,
        mellomlagring: undefined,
    },
    [ScenarioType.ingenRegistrerteBarn]: {
        ...ingenBarnProfil,
        mellomlagring: undefined,
    },
};

export const getScenarioMockData = (scenario: ScenarioType): ScenarioData => structuredClone(scenarioData[scenario]);
