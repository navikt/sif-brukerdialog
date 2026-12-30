import { createStore } from '@sif/mock-utils';

import { getScenarioMockData } from '../scenarios/scenarioer';
import type { ScenarioData } from '../scenarios/types';
import { ScenarioType } from '../scenarios/types';

export const store = createStore<ScenarioData, ScenarioType>({
    storageKey: 'OPPLARINGSPENGER_V2_MOCK_DATA',
    scenarioKey: 'OPPLARINGSPENGER_V2_MOCK_SCENARIO',
    getScenarioData: getScenarioMockData,
    scenarioValues: Object.values(ScenarioType),
    defaultScenario: ScenarioType.default,
});
