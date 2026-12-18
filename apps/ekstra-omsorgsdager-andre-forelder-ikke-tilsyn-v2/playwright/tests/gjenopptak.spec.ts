import { expect, test } from '@playwright/test';

import { fyllUtAnnenForelder, startSøknad } from '../utils/soknadsflyt';
import { testAccessibility } from '../utils/testAccessibility';

test('gjenopptar søknaden i riktig steg med tidligere svar', async ({ page }) => {
    await startSøknad(page);
    await page
        .getByLabel('Skriv inn fødselsnummeret til den andre forelderen, 11 siffer')
        .fill('31929198533');
    await page.getByLabel('Skriv inn navnet til den andre forelderen').fill('Test Forelder');

    const mellomlagring = page.waitForResponse((response) => {
        const request = response.request();
        return (
            request.url().includes('/mellomlagring/') &&
            request.method() === 'PUT' &&
            request.postDataJSON()?.resumeStepId === 'annen-forelders-situasjon'
        );
    });

    await fyllUtAnnenForelder(page);
    await mellomlagring;
    await page.goto('/');

    await expect(page).toHaveURL(/\/soknad\/situasjonen-deres$/);
    await page.getByRole('button', { name: 'Forrige steg' }).click();
    await expect(page.getByLabel('Skriv inn navnet til den andre forelderen')).toHaveValue('Test Forelder');
    await page.getByLabel('Skriv inn navnet til den andre forelderen').fill('Endret Forelder');
    await page.getByRole('button', { name: 'Neste steg', exact: true }).click();
    await expect(
        page.getByRole('heading', { name: 'Den andre forelderens situasjon', level: 1 }),
    ).toBeVisible();
    await testAccessibility(page);
});
