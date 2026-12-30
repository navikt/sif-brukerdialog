import { expect, test } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';
import { åpneSøknad } from '../utils/soknadsflyt';
import { testAccessibility } from '../utils/testAccessibility';

test('viser velkomstsiden med tilgjengelig startflyt', async ({ page }) => {
    await åpneSøknad(page);

    await expect(page.getByRole('heading', { name: 'Søknad om opplæringspenger', level: 1 })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start søknad' })).toBeVisible();
    await testAccessibility(page);
});

test('starter v1-utkast på velkomstsiden', async ({ page }) => {
    await åpneSøknad(page, ScenarioType.v1Utkast);

    await expect(page.getByRole('heading', { name: 'Søknad om opplæringspenger', level: 1 })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start søknad' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Hei Test' })).toBeVisible();
});
