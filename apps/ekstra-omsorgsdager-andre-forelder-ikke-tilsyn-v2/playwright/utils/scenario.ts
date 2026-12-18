import type { Page } from '@playwright/test';

import type { ScenarioType } from '../../mock/scenarios/types';

const SCENARIO_KEY = 'OMS_ANNEN_FORELDER_V2_MOCK_SCENARIO';

export const setScenario = async (page: Page, scenario: ScenarioType) => {
    await page.addInitScript(
        ({ scenarioKey, selectedScenario }) => {
            window.localStorage.setItem(scenarioKey, selectedScenario);
        },
        { scenarioKey: SCENARIO_KEY, selectedScenario: scenario },
    );
};
