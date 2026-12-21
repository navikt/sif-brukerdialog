import { expect, test } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';
import { setScenario } from '../utils/scenario';
import { fyllUtKurs, startSøknad, svarOmBarnet } from '../utils/soknadsflyt';

test('gjenopptar et v2-utkast på neste steg', async ({ page }) => {
    await setScenario(page, ScenarioType.default);
    await page.goto('/');
    await startSøknad(page);
    await svarOmBarnet(page);
    await fyllUtKurs(page);

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Din arbeidssituasjon', level: 1 })).toBeVisible();
    await page.getByRole('button', { name: 'Forrige steg' }).click();
    await expect(
        page
            .locator('div')
            .filter({ hasText: /^Ahus \(Akershus universitetssykehus\)$/ })
            .first(),
    ).toBeVisible();
});
