import { expect, test } from '@playwright/test';

import { testAccessibility } from '../utils/testAccessibility';

test('viser velkomstsiden', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Søknad om pleiepenger for sykt barn' })).toBeVisible();
    await testAccessibility(page);
});
