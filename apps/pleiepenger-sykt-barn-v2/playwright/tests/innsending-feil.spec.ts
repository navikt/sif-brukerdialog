import { expect, test } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';
import { gåTilLegeerklæring, gåVidere } from '../utils/soknadsflyt';
import { testAccessibility } from '../utils/testAccessibility';

test('kan sende søknaden på nytt etter en midlertidig innsendingfeil', async ({ page }) => {
    await gåTilLegeerklæring(page, ScenarioType.innsendingFeilerFørsteGang);
    await page.locator('input[type="file"]').setInputFiles({
        name: 'legeerklaering.pdf',
        mimeType: 'application/pdf',
        buffer: Buffer.from('%PDF-1.4\n%%EOF'),
    });
    await expect(page.getByText('legeerklaering.pdf', { exact: true })).toBeVisible();
    await gåVidere(page);
    await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
    await testAccessibility(page);
    await page
        .getByRole('checkbox', {
            name: 'Jeg bekrefter at opplysningene jeg har gitt er riktige, og at jeg ikke har holdt tilbake opplysninger som har betydning for min rett til pleiepenger.',
            exact: true,
        })
        .check();

    const førsteInnsending = page.waitForResponse(
        (response) =>
            response.url().endsWith('/pleiepenger-sykt-barn/innsending') &&
            response.request().method() === 'POST' &&
            response.status() === 500,
    );
    await gåVidere(page);
    await førsteInnsending;
    await expect(
        page.getByText('Oops, noe gikk galt - vennligst prøv på nytt. Hvis feilen fortsetter kan du prøve på nytt om litt.'),
    ).toBeVisible();
    await expect(page.getByText('legeerklaering.pdf', { exact: true })).toBeVisible();
    await expect(
        page.getByRole('checkbox', {
            name: 'Jeg bekrefter at opplysningene jeg har gitt er riktige, og at jeg ikke har holdt tilbake opplysninger som har betydning for min rett til pleiepenger.',
            exact: true,
        }),
    ).toBeChecked();
    await testAccessibility(page);

    const nyInnsending = page.waitForResponse(
        (response) =>
            response.url().endsWith('/pleiepenger-sykt-barn/innsending') &&
            response.request().method() === 'POST' &&
            response.status() === 202,
    );
    await gåVidere(page);
    await nyInnsending;
    await expect(
        page.getByRole('heading', { name: 'Vi har mottatt søknaden din om pleiepenger for sykt barn', exact: true }),
    ).toBeVisible();
});
