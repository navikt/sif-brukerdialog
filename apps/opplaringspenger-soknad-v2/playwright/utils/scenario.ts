import type { Page } from '@playwright/test';

import type { ScenarioType } from '../../mock/scenarios/types';

const SCENARIO_KEY = 'OPPLARINGSPENGER_V2_MOCK_SCENARIO';

export const setScenario = async (page: Page, scenario: ScenarioType) => {
    await page.addInitScript(
        ({ scenarioKey, selectedScenario }) => {
            globalThis.localStorage.setItem(scenarioKey, selectedScenario);
        },
        { scenarioKey: SCENARIO_KEY, selectedScenario: scenario },
    );
};
