import { expect, test } from '@playwright/test';

import {
    fyllUtArbeidssituasjon,
    gåTilArbeidssituasjon,
    gåTilMedlemskap,
} from '../utils/soknadsflyt';
import { testAccessibility } from '../utils/testAccessibility';

test('registrerer jobb i et annet EØS-land', async ({ page }) => {
    await gåTilArbeidssituasjon(page);
    await fyllUtArbeidssituasjon(page);
    await page
        .getByRole('radiogroup', {
            name: 'Har du jobbet som arbeidstaker eller frilanser i et annet EØS-land i løpet av de 3 siste månedene før perioden du søker om?',
            exact: true,
        })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();

    await page.getByRole('button', { name: 'Legg til jobb i et annet EØS-land', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: 'Jobbet i et annet EØS-land', exact: true })).toBeVisible();
    await expect(dialog.getByLabel('Fra og med', { exact: true })).toBeVisible();
    await testAccessibility(page);
    const fraOgMed = dialog.getByLabel('Fra og med', { exact: true });
    const tilOgMed = dialog.getByLabel('Til og med', { exact: true });
    await fraOgMed.fill('01.04.2026');
    await fraOgMed.press('Tab');
    await tilOgMed.fill('30.04.2026');
    await tilOgMed.press('Tab');
    await expect(dialog.getByLabel('Velg land', { exact: true })).toBeVisible();
    await dialog.getByLabel('Velg land', { exact: true }).selectOption({ label: 'Sverige' });
    await dialog
        .getByRole('radiogroup', { name: 'Hva jobbet du som?', exact: true })
        .getByRole('radio', { name: 'Arbeidstaker', exact: true })
        .check();
    await dialog.getByLabel('Skriv inn navnet på arbeidsgiveren', { exact: true }).fill('Nordic AS');
    await dialog.getByRole('button', { name: 'Legg til', exact: true }).click();

    await expect(page.getByText('01.04.2026 - 30.04.2026: Sverige', { exact: true })).toBeVisible();
    await expect(page.getByText('Jobbet som arbeidstaker hos Nordic AS', { exact: true })).toBeVisible();
});

test('registrerer utenlandsk næringsvirksomhet', async ({ page }) => {
    await gåTilArbeidssituasjon(page);
    await fyllUtArbeidssituasjon(page);
    await page
        .getByRole('radiogroup', {
            name: 'Har du jobbet som selvstendig næringsdrivende i et annet EØS-land i løpet av de 3 siste årene før perioden du søker om?',
            exact: true,
        })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();

    await page
        .getByRole('button', { name: 'Legg til næringsvirksomhet i et annet EØS-land', exact: true })
        .click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: 'Opplysninger om virksomheten', exact: true })).toBeVisible();
    await expect(
        dialog.getByRole('radiogroup', { name: 'Hvilken type virksomhet hadde du?', exact: true }),
    ).toBeVisible();
    await testAccessibility(page);
    await dialog
        .getByRole('radiogroup', { name: 'Hvilken type virksomhet hadde du?', exact: true })
        .getByRole('radio', { name: 'Annet', exact: true })
        .check();
    await dialog.getByLabel('Skriv inn navnet på virksomheten', { exact: true }).fill('Fjordbruk AS');
    await dialog
        .getByLabel('I hvilket land var Fjordbruk AS registrert i?', { exact: true })
        .selectOption({ label: 'Sverige' });
    await dialog
        .getByLabel('Skriv inn virksomhetens organisasjonsnummer/identifikasjonsnummer', { exact: true })
        .fill('SE-123456');
    await dialog.getByLabel('Startdato', { exact: true }).fill('01.04.2024');
    await dialog.getByLabel('Sluttdato', { exact: true }).fill('30.04.2024');
    await dialog.getByRole('button', { name: 'Legg til', exact: true }).click();

    await expect(page.getByText('Fjordbruk AS', { exact: true })).toBeVisible();
    await expect(page.getByText('Sverige. 01.04.2024 - 30.04.2024.', { exact: true })).toBeVisible();
});

test('registrerer et tidligere utenlandsopphold i medlemskap', async ({ page }) => {
    await gåTilMedlemskap(page);
    await page
        .getByRole('radiogroup', {
            name: 'Har du bodd i utlandet i hele eller deler av de siste 12 månedene?',
            exact: true,
        })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();
    await page
        .getByRole('radiogroup', {
            name: 'Planlegger du å bo i utlandet i hele eller deler av de neste 12 månedene?',
            exact: true,
        })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();

    await page.getByRole('button', { name: 'Legg til nytt utenlandsopphold', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('heading', { name: 'Utenlandsopphold siste 12 måneder', exact: true })).toBeVisible();
    await expect(dialog.getByLabel('Velg land', { exact: true })).toBeVisible();
    await testAccessibility(page);
    await dialog.getByLabel('Velg land', { exact: true }).selectOption({ label: 'Sverige' });
    await dialog.getByLabel('Fra og med', { exact: true }).fill('01.03.2026');
    await dialog.getByLabel('Til og med', { exact: true }).fill('10.03.2026');
    await dialog.getByRole('button', { name: 'Legg til', exact: true }).click();

    await expect(page.getByRole('link', { name: '01.03.2026 - 10.03.2026: Sverige', exact: true })).toBeVisible();
});
