import { expect, test } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';
import { gåTilLegeerklæring, gåVidere } from '../utils/soknadsflyt';
import { testAccessibility } from '../utils/testAccessibility';

test('viser feilmelding og deaktiverer innsending når legeerklæringen mangler', async ({ page }) => {
    await gåTilLegeerklæring(page, ScenarioType.vedleggEksistererIkke);
    await page.locator('input[type="file"]').setInputFiles({
        name: 'legeerklaering.pdf',
        mimeType: 'application/pdf',
        buffer: Buffer.from('%PDF-1.4\n%%EOF'),
    });
    await expect(page.getByText('legeerklaering.pdf', { exact: true })).toBeVisible();

    const vedleggssjekk = page.waitForResponse(
        (response) =>
            response.url().endsWith('/vedlegg/eksisterer') &&
            response.request().method() === 'POST' &&
            response.ok(),
    );
    await gåVidere(page);
    const sjekkresultat = (await (await vedleggssjekk).json()) as Array<{ finnes: boolean }>;
    expect(sjekkresultat).toEqual([expect.objectContaining({ finnes: false })]);
    await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
    await testAccessibility(page);
    await expect(
        page.getByText(
            'Det er en feil med dokumentet som er lastet opp. Dette må lastes opp på nytt.',
            { exact: true },
        ),
    ).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeDisabled();
    await testAccessibility(page);
});
