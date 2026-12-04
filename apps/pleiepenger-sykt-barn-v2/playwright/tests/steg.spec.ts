import { expect, test } from '@playwright/test';

import {
    fyllUtArbeidssituasjon,
    gåTilArbeidssituasjon,
    gåTilArbeidstid,
    gåTilOmsorgstilbud,
    gåTilTidsrom,
    gåVidere,
} from '../utils/soknadsflyt';
import { testAccessibility } from '../utils/testAccessibility';

test('tidsrom rydder utenlandsopphold når svaret endres til nei', async ({ page }) => {
    await gåTilTidsrom(page);
    await page.getByLabel('Fra og med', { exact: true }).fill('01.06.2026');
    await page.getByLabel('Til og med', { exact: true }).fill('30.06.2026');
    await page
        .getByRole('radiogroup', { name: 'Skal du reise til utlandet i perioden du søker for?', exact: true })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();
    await page
        .getByRole('radiogroup', { name: 'Skal du ha ferie i perioden du søker for?', exact: true })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();
    await gåVidere(page);
    await expect(
        page
            .getByText(
                'Du har svart ja til at du skal til utlandet i perioden med pleiepenger. Legg til minst ett utenlandsopphold.',
            )
            .first(),
    ).toBeVisible();

    await page
        .getByRole('radiogroup', { name: 'Skal du reise til utlandet i perioden du søker for?', exact: true })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();
    await expect(page.getByRole('button', { name: 'Legg til utenlandsopphold' })).toHaveCount(0);
    await testAccessibility(page);
    await gåVidere(page);
    await expect(page.getByRole('heading', { name: 'Arbeidssituasjonen din', exact: true })).toBeVisible();
});

test('arbeidssituasjon krever svar og går videre med en ansatt', async ({ page }) => {
    await gåTilArbeidssituasjon(page);
    await gåVidere(page);
    await expect(
        page
            .getByText('Du må svare ja eller nei på om du er ansatt hos SNILL TORPEDO i perioden du søker pleiepenger.')
            .first(),
    ).toBeVisible();

    await fyllUtArbeidssituasjon(page);
    await testAccessibility(page);
    await gåVidere(page);
    await expect(page.getByRole('heading', { name: 'Jobb i søknadsperioden', exact: true })).toBeVisible();
});

test('arbeidstid støtter redusert arbeid med samme timer hver uke', async ({ page }) => {
    await gåTilArbeidstid(page);
    await page
        .getByRole('radiogroup', {
            name: 'Hvilken situasjon gjelder for deg hos SNILL TORPEDO i søknadsperioden?',
            exact: true,
        })
        .getByRole('radio', { name: 'Jeg kombinerer delvis jobb med pleiepenger', exact: true })
        .check();
    await page
        .getByRole('radiogroup', {
            name: 'Jobber du like mye hver uke hos SNILL TORPEDO i perioden?',
            exact: true,
        })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();
    await gåVidere(page);
    await expect(page.getByText('Du må oppgi hvor mange timer du jobber hos SNILL TORPEDO.').first()).toBeVisible();

    await page
        .getByLabel('Hvor mange timer jobber du hver uke hos SNILL TORPEDO i perioden?', { exact: true })
        .fill('15');
    await testAccessibility(page);
    await gåVidere(page);
    await expect(page.getByRole('heading', { name: 'Omsorgstilbud i søknadsperioden', exact: true })).toBeVisible();
});

test('omsorgstilbud støtter fast ukeplan på totalgrensen', async ({ page }) => {
    await gåTilOmsorgstilbud(page);
    await gåVidere(page);
    await expect(
        page
            .getByText('Du må svare ja eller nei på om barnet har vært fast og regelmessig i et omsorgstilbud.')
            .first(),
    ).toBeVisible();

    await page.getByRole('radio', { name: 'Ja, i hele eller deler av perioden', exact: true }).check();
    await page.getByRole('radio', { name: 'Hver uke var lik', exact: true }).check();
    await gåVidere(page);
    await expect(
        page.getByText('Du må fylle ut den tiden i omsorgstilbudet som er fast og regelmessig.').first(),
    ).toBeVisible();

    for (const weekday of ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']) {
        const day = page.getByTestId(`fasteDager__${weekday}`);
        await day.getByLabel('Timer', { exact: true }).fill('7');
        await day.getByLabel('Minutter', { exact: true }).fill('30');
    }
    await testAccessibility(page);
    await gåVidere(page);
    await expect(page.getByRole('heading', { name: 'Nattevåk og beredskap', exact: true })).toBeVisible();
});
