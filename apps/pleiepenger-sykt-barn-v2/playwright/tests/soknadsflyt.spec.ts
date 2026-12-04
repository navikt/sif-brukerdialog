import { expect, test } from '@playwright/test';

test('velger barn og går gjennom øvrige steg uten å tillate innsending', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('checkbox').check();
    await page.locator('button[type="submit"]').click();

    await expect(page.getByRole('heading', { name: 'Barn', exact: true })).toBeVisible();
    await page.getByRole('radio').first().check();
    await page.locator('button[type="submit"]').click();

    await expect(page.getByRole('heading', { name: 'Perioden med pleiepenger', exact: true })).toBeVisible();
    await page.getByLabel('Fra og med', { exact: true }).fill('01.06.2026');
    await page.getByLabel('Til og med', { exact: true }).fill('10.06.2026');
    await page
        .getByRole('radiogroup', { name: 'Skal du reise til utlandet i perioden du søker for?', exact: true })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();
    await page
        .getByRole('radiogroup', { name: 'Skal du ha ferie i perioden du søker for?', exact: true })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();
    await page.locator('button[type="submit"]').click();

    await expect(page.getByRole('heading', { name: 'Arbeidssituasjonen din', exact: true })).toBeVisible();
    await page
        .getByRole('radiogroup', {
            name: 'Stemmer det at du er ansatt hos SNILL TORPEDO i perioden du søker for?',
            exact: true,
        })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();
    await page
        .getByLabel('Hvor mange timer jobber du normalt per uke hos SNILL TORPEDO?', { exact: true })
        .fill('37,5');
    for (const question of [
        'Mottar du omsorgsstønad fra kommunen?',
        'Mottar du fosterhjemsgodtgjørelse fra kommunen?',
        'Jobber du som frilanser eller mottar du honorar?',
        'Er du selvstendig næringsdrivende i perioden du søker for?',
        'Har du jobbet som arbeidstaker eller frilanser i et annet EØS-land i løpet av de 3 siste månedene før perioden du søker om?',
        'Har du jobbet som selvstendig næringsdrivende i et annet EØS-land i løpet av de 3 siste årene før perioden du søker om?',
    ]) {
        await page
            .getByRole('radiogroup', { name: question, exact: true })
            .getByRole('radio', { name: 'Nei', exact: true })
            .check();
    }
    await page.locator('button[type="submit"]').click();

    await expect(page.getByRole('heading', { name: 'Jobb i søknadsperioden', exact: true })).toBeVisible();
    await page
        .getByRole('radiogroup', {
            name: 'Hvilken situasjon gjelder for deg hos SNILL TORPEDO i søknadsperioden?',
            exact: true,
        })
        .getByRole('radio', { name: 'Jeg jobber ikke', exact: true })
        .check();
    await page.locator('button[type="submit"]').click();

    await expect(page.getByRole('heading', { name: 'Omsorgstilbud i søknadsperioden', exact: true })).toBeVisible();
    await page.getByRole('radio', { name: 'Ja, i hele eller deler av perioden', exact: true }).check();
    await page.getByRole('radio', { name: /varier/ }).check();
    await page.locator('button[type="submit"]').click();
    await expect(
        page.getByText('Du har ikke oppgitt noe tid for hvor mye barnet er i et omsorgstilbud i perioden.').first(),
    ).toBeVisible();
    await expect(page.getByTestId('calendar-grid-date-2026-06-11')).toHaveAttribute('aria-hidden', 'true');
    await page.getByTestId('calendar-grid-date-2026-06-01').click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('radio', { name: 'Ja', exact: true }).check();
    await dialog.getByLabel('Timer', { exact: true }).fill('2');
    await dialog.getByLabel('Minutter', { exact: true }).fill('30');
    await dialog.getByRole('checkbox', { name: 'Gjenta denne tiden for flere dager' }).check();
    await dialog.getByRole('radio', { name: 'Alle dager i uke 23', exact: true }).check();
    await dialog.getByRole('button', { name: 'Lagre', exact: true }).click();
    await expect(page.getByText('5 dager med omsorgstilbud registrert.')).toBeVisible();
    await page.locator('button[type="submit"]').click();

    await expect(page.getByRole('heading', { name: 'Nattevåk og beredskap', exact: true })).toBeVisible();
    for (const question of [
        'Gjør barnets sykdom at du må være våken om nettene, slik at du ikke kan kan gå på jobb?',
        'Gjør barnets sykdom at du må være i beredskap, slik at du må være borte fra jobb?',
    ]) {
        await page
            .getByRole('radiogroup', { name: question, exact: true })
            .getByRole('radio', { name: 'Nei', exact: true })
            .check();
    }
    await page.locator('button[type="submit"]').click();

    await expect(page.getByRole('heading', { name: 'Medlemskap', exact: true })).toBeVisible();
    for (const question of [
        'Har du bodd i utlandet i hele eller deler av de siste 12 månedene?',
        'Planlegger du å bo i utlandet i hele eller deler av de neste 12 månedene?',
    ]) {
        await page
            .getByRole('radiogroup', { name: question, exact: true })
            .getByRole('radio', { name: 'Nei', exact: true })
            .check();
    }
    await page.locator('button[type="submit"]').click();
    await expect(page.getByRole('heading', { name: 'Last opp legeerklæring', exact: true })).toBeVisible();
    await page.locator('button[type="submit"]').click();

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
