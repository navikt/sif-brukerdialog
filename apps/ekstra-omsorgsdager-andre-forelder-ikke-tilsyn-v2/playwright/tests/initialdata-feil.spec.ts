import { expect, test } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';
import { setScenario } from '../utils/scenario';
import { testAccessibility } from '../utils/testAccessibility';

test('viser feilside når initialdata ikke kan hentes', async ({ page }) => {
    await setScenario(page, ScenarioType.initialDataFeiler);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Noe gikk galt' })).toBeVisible();
    await testAccessibility(page);
});
