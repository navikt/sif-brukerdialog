import { expect, test } from '@playwright/test';

test('velger barn og går gjennom øvrige steg uten å tillate innsending', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('checkbox').check();
    await page.locator('button[type="submit"]').click();

    await expect(page.getByRole('heading', { name: 'Barn', exact: true })).toBeVisible();
    await page.getByRole('radio').first().check();
    await page.locator('button[type="submit"]').click();

    for (const title of [
        'Perioden med pleiepenger',
        'Arbeidssituasjonen din',
        'Jobb i søknadsperioden',
        'Omsorgstilbud i søknadsperioden',
        'Nattevåk og beredskap',
        'Medlemskap',
        'Last opp legeerklæring',
    ]) {
        await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
        await page.locator('button[type="submit"]').click();
    }

    await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeDisabled();
});

test('gjenopptar på neste steg etter reload', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('checkbox').check();
    await page.locator('button[type="submit"]').click();
    await expect(page.getByRole('heading', { name: 'Barn', exact: true })).toBeVisible();
    await page.getByRole('radio').first().check();

    const saved = page.waitForResponse(
        (response) =>
            response.url().endsWith('/mellomlagring/PLEIEPENGER_SYKT_BARN') &&
            response.request().method() === 'PUT' &&
            response.ok(),
    );
    await page.locator('button[type="submit"]').click();
    await saved;
    await expect(page.getByRole('heading', { name: 'Perioden med pleiepenger', exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Perioden med pleiepenger', exact: true })).toBeVisible();
});
