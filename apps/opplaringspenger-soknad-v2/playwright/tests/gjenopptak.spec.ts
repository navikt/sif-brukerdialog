import { expect, test } from '@playwright/test';

import { SøknadStepId } from '../../src/app/types/SoknadStepId';
import { åpneSøknad, forventSteg, fyllUtKurs, gåTilSteg, startSøknad, svarOmBarnet } from '../utils/soknadsflyt';

test('gjenopptar et v2-utkast på neste steg', async ({ page }) => {
    await åpneSøknad(page);
    await startSøknad(page);
    await svarOmBarnet(page);
    const mellomlagret = page.waitForResponse(
        (response) =>
            response.request().method() === 'PUT' &&
            response.url().endsWith('/mellomlagring/OPPLARINGSPENGER') &&
            response.request().postDataJSON().resumeStepId === SøknadStepId.ARBEIDSSITUASJON &&
            response.ok(),
    );
    await fyllUtKurs(page);
    await mellomlagret;

    await page.goto('/');
    await forventSteg(page, 'Din arbeidssituasjon');
    await gåTilSteg(page, 'Om opplæringen');
    await expect(
        page.getByRole('list').getByText('Ahus (Akershus universitetssykehus)', { exact: true }),
    ).toBeVisible();
});
