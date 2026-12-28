import { expect, test } from '@playwright/test';

import { åpneSøknad, forventSteg, fyllUtKurs, gåTilSteg, startSøknad, svarOmBarnet } from '../utils/soknadsflyt';

test('gjenopptar et v2-utkast på neste steg', async ({ page }) => {
    await åpneSøknad(page);
    await startSøknad(page);
    await svarOmBarnet(page);
    await fyllUtKurs(page);

    await page.goto('/');
    await forventSteg(page, 'Din arbeidssituasjon');
    await gåTilSteg(page, 'Om opplæringen');
    await expect(
        page.getByRole('list').getByText('Ahus (Akershus universitetssykehus)', { exact: true }),
    ).toBeVisible();
});
