import { expect, test } from '@playwright/test';

import { gåTilSøknadsperiode, gåVidere, velgJa } from '../utils/soknadsflyt';
import { testAccessibility } from '../utils/testAccessibility';

test('registrerer utenlandsopphold og ferie i søknadsperioden', async ({ page }) => {
    await gåTilSøknadsperiode(page);
    await page.getByLabel('Fra og med', { exact: true }).fill('01.06.2026');
    await page.getByLabel('Til og med', { exact: true }).fill('30.06.2026');

    await page
        .getByRole('radiogroup', { name: 'Skal du reise til utlandet i perioden du søker for?', exact: true })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();

    await page.getByRole('button', { name: 'Legg til utenlandsopphold', exact: true }).click();
    const utenlandsoppholdDialog = page.getByRole('dialog', { name: 'Utenlandsopphold', exact: true });
    await expect(utenlandsoppholdDialog.getByRole('heading', { name: 'Utenlandsopphold', exact: true })).toBeVisible();
    await expect(utenlandsoppholdDialog.getByLabel('Velg land', { exact: true })).toBeVisible();
    await testAccessibility(page);
    await utenlandsoppholdDialog.getByLabel('Velg land', { exact: true }).selectOption({ label: 'Sverige' });
    await utenlandsoppholdDialog
        .getByLabel('Fra og med', { exact: true })
        .fill('01.06.2026');
    await utenlandsoppholdDialog
        .getByLabel('Til og med', { exact: true })
        .fill('03.06.2026');
    await utenlandsoppholdDialog
        .getByRole('radiogroup', { name: 'Er barnet sammen med deg til Sverige?', exact: true })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();
    await utenlandsoppholdDialog.getByRole('button', { name: 'Legg til', exact: true }).click();

    await expect(
        page
            .getByRole('group', { name: 'Utenlandsopphold i perioden', exact: true })
            .getByText('01.06.2026 - 03.06.2026: Sverige', { exact: true }),
    ).toBeVisible();

    await page
        .getByRole('radiogroup', { name: 'Skal du ha ferie i perioden du søker for?', exact: true })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();
    await page.getByRole('button', { name: 'Legg til ferie', exact: true }).click();

    const ferieDialog = page.getByRole('dialog', { name: 'Ferie', exact: true });
    await expect(ferieDialog.getByRole('heading', { name: 'Ferie', exact: true })).toBeVisible();
    await expect(ferieDialog.getByLabel('Fra og med', { exact: true })).toBeVisible();
    await testAccessibility(page);
    await ferieDialog.getByLabel('Fra og med', { exact: true }).fill('08.06.2026');
    await ferieDialog.getByLabel('Til og med', { exact: true }).fill('09.06.2026');
    await ferieDialog.getByRole('button', { name: 'Legg til', exact: true }).click();

    await expect(
        page
            .getByRole('group', { name: 'Ferie i perioden', exact: true })
            .getByText('08.06.2026 - 09.06.2026', { exact: true }),
    ).toBeVisible();

    await gåVidere(page);
    await expect(page.getByRole('heading', { name: 'Arbeidssituasjonen din', exact: true })).toBeVisible();
});

test('lar søkeren legge til utenlandsopphold og ferie før søknadsperioden er fylt ut', async ({ page }) => {
    await gåTilSøknadsperiode(page);

    await velgJa(page, 'Skal du reise til utlandet i perioden du søker for?');
    await velgJa(page, 'Skal du ha ferie i perioden du søker for?');

    await expect(page.getByRole('button', { name: 'Legg til utenlandsopphold', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Legg til ferie', exact: true })).toBeVisible();
});
