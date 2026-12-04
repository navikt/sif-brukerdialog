import { Page } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';

const SCENARIO_KEY = 'PSB_SOKNAD_MOCK_SCENARIO';

export const setScenario = async (page: Page, scenario = ScenarioType.default) => {
    await page.addInitScript(
        ({ key, value }) => {
            window.localStorage.setItem(key, value);
        },
        { key: SCENARIO_KEY, value: scenario },
    );
};
