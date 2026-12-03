import { expect, test } from '@playwright/test';

test('viser velkomstsiden', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Søknad om pleiepenger for sykt barn' })).toBeVisible();
});
