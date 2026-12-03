import AxeBuilder from '@axe-core/playwright';
import { expect, Page, test } from '@playwright/test';
import { MellomlagringBlob } from '@sif/soknad-app';

import { ScenarioType } from '../../mock/scenarios/types';
import { SøknadStepId } from '../../src/app/types/SoknadStepId';

const startSøknad = async (page: Page, scenario = ScenarioType.default) => {
    await page.addInitScript((valgtScenario) => {
        localStorage.setItem('PSB_SOKNAD_MOCK_SCENARIO', valgtScenario);
    }, scenario);
    await page.goto('/');
    await page.getByRole('checkbox').check();
    await page.locator('button[type="submit"]').click();
    await expect(page.getByRole('heading', { name: 'Barn', exact: true })).toBeVisible();
};

test('krever valg av barn og lar registrert barn erstatte et ufullstendig annet barn', async ({ page }) => {
    await startSøknad(page);
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText('Du må velge hvilket barn søknaden gjelder.').first()).toBeVisible();
    await page.getByRole('radio', { name: 'Søknaden gjelder et annet barn', exact: true }).check();
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText('Du må skrive inn navnet på barnet.').first()).toBeVisible();

    await page.getByRole('radio').first().check();
    await page.locator('button[type="submit"]').click();
    await expect(page.getByRole('heading', { name: 'Perioden med pleiepenger', exact: true })).toBeVisible();
});

test('rydder fødselsattest og relasjonsbeskrivelse når registrert barn erstatter annet barn', async ({ page }) => {
    await startSøknad(page);
    const annetBarn = page.getByRole('radio', { name: 'Søknaden gjelder et annet barn', exact: true });
    const harIkkeFnr = page.getByRole('checkbox', { name: 'Barnet har ikke fødselsnummer/D-nummer', exact: true });
    const relasjonAnnet = page
        .getByRole('radiogroup', { name: 'Hvilken relasjon har du til barnet?', exact: true })
        .getByRole('radio', { name: 'Annet', exact: true });
    const beskrivelse = page.getByLabel(
        'Beskriv hvem du er i forhold til barnet, og hvilken tilsynsrolle du har i perioden du søker for',
        { exact: true },
    );

    await annetBarn.check();
    await harIkkeFnr.check();
    await page.getByRole('radio', { name: 'Barnet bor i utlandet', exact: true }).check();
    await page.getByLabel('Barnets navn', { exact: true }).fill('Test Barn');
    await relasjonAnnet.check();
    await beskrivelse.fill('Jeg er besteforelder og er sammen med barnet på sykehuset.');
    await page.locator('input[type="file"]').setInputFiles({
        name: 'fødselsattest.pdf',
        mimeType: 'application/pdf',
        buffer: Buffer.from('%PDF-1.4\n%%EOF'),
    });
    await expect(page.getByText('fødselsattest.pdf', { exact: true })).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeEnabled();

    await page.getByRole('radio').first().check();
    await annetBarn.check();
    await expect(page.getByLabel('Barnets navn', { exact: true })).toHaveValue('');
    await expect(harIkkeFnr).not.toBeChecked();
    await harIkkeFnr.check();
    await page.getByRole('radio', { name: 'Barnet bor i utlandet', exact: true }).check();
    await expect(page.getByText('fødselsattest.pdf', { exact: true })).toHaveCount(0);
    await relasjonAnnet.check();
    await expect(beskrivelse).toHaveValue('');
});

test('viser annet barn direkte uten registrerte barn og rydder skjulte valideringsfeil', async ({ page }) => {
    await startSøknad(page, ScenarioType.ingenRegistrerteBarn);
    await expect(page.getByRole('group', { name: 'Velg hvilket barn søknaden gjelder' })).toHaveCount(0);
    await page.getByRole('checkbox', { name: 'Barnet har ikke fødselsnummer/D-nummer', exact: true }).check();
    await expect(page.getByLabel('Barnets fødselsnummer/D-nummer', { exact: true })).toBeDisabled();
    await page
        .getByRole('radio', { name: 'Barnet er nyfødt, og har ikke fått fødselsnummer enda', exact: true })
        .check();
    await page.getByLabel('Barnets navn', { exact: true }).fill('Test Barn');
    await page.getByLabel('Barnets fødselsdato', { exact: true }).fill('01.01.2020');
    await page
        .getByRole('radiogroup', { name: 'Hvilken relasjon har du til barnet?', exact: true })
        .getByRole('radio', { name: 'Annet', exact: true })
        .check();
    await page.locator('button[type="submit"]').click();
    await expect(
        page
            .getByText(
                'Du må beskrive hvem du er i forhold til barnet, og hvilken tilsynsrolle du har i perioden du søker om.',
            )
            .first(),
    ).toBeVisible();
    await page.getByRole('radio', { name: 'Mor', exact: true }).check();
    await expect(page.getByRole('heading', { name: 'Fødselsattest', exact: true })).toHaveCount(0);

    const accessibility = await new AxeBuilder({ page }).analyze();
    expect(accessibility.violations).toEqual([]);
    await page.locator('button[type="submit"]').click();
    await expect(page.getByRole('heading', { name: 'Perioden med pleiepenger', exact: true })).toBeVisible();
});

test('avviser ugyldig fødselsnummer og nullstiller feltet når barnet mangler fødselsnummer', async ({ page }) => {
    await startSøknad(page, ScenarioType.ingenRegistrerteBarn);
    const fødselsnummer = page.getByLabel('Barnets fødselsnummer/D-nummer', { exact: true });
    await fødselsnummer.fill('123');
    await page.getByLabel('Barnets navn', { exact: true }).fill('Test Barn');
    await page.getByRole('radio', { name: 'Mor', exact: true }).check();
    await page.locator('button[type="submit"]').click();
    await expect(
        page
            .getByText(
                'Fødselsnummeret/D-nummeret du har tastet inn er ikke et gyldig norsk fødselsnummer. Kontroller at du har tastet inn riktig.',
            )
            .first(),
    ).toBeVisible();
    await page.getByRole('checkbox', { name: 'Barnet har ikke fødselsnummer/D-nummer', exact: true }).check();
    await expect(fødselsnummer).toHaveValue('');
    await page
        .getByRole('radio', { name: 'Barnet er nyfødt, og har ikke fått fødselsnummer enda', exact: true })
        .check();
    await page.getByLabel('Barnets fødselsdato', { exact: true }).fill('01.01.2020');
    await page.locator('button[type="submit"]').click();
    await expect(page.getByRole('heading', { name: 'Perioden med pleiepenger', exact: true })).toBeVisible();
});

test('laster opp og sletter fødselsattest og gjenopptar barnets opplysninger', async ({ page }) => {
    await startSøknad(page, ScenarioType.ingenRegistrerteBarn);
    await page.getByRole('checkbox', { name: 'Barnet har ikke fødselsnummer/D-nummer', exact: true }).check();
    await page.getByRole('radio', { name: 'Barnet bor i utlandet', exact: true }).check();
    await page.getByLabel('Barnets navn', { exact: true }).fill('Test Barn');
    await page.getByLabel('Barnets fødselsdato', { exact: true }).fill('01.01.2020');
    await page.getByRole('radio', { name: 'Mor', exact: true }).check();
    await page.locator('input[type="file"]').setInputFiles({
        name: 'fødselsattest.pdf',
        mimeType: 'application/pdf',
        buffer: Buffer.from('%PDF-1.4\n%%EOF'),
    });
    await expect(page.getByText('fødselsattest.pdf', { exact: true })).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeEnabled();
    await page.locator('button[type="submit"]').click();
    await expect(page.getByRole('heading', { name: 'Perioden med pleiepenger', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Forrige steg', exact: true }).click();
    await expect(page.getByText('fødselsattest.pdf', { exact: true })).toBeVisible();

    const slettet = page.waitForResponse((response) => {
        if (
            !response.url().endsWith('/mellomlagring/PLEIEPENGER_SYKT_BARN') ||
            response.request().method() !== 'PUT' ||
            !response.ok()
        ) {
            return false;
        }
        const blob: MellomlagringBlob = response.request().postDataJSON();
        const vedlegg = blob.persistedFormValues?.[SøknadStepId.OPPLYSNINGER_OM_BARNET]?.fødselsattest;
        return Array.isArray(vedlegg) && vedlegg.length === 0;
    });
    await page
        .getByRole('listitem')
        .filter({ hasText: 'fødselsattest.pdf' })
        .getByRole('button', { name: /slett/i })
        .click();
    await expect(page.getByText('fødselsattest.pdf', { exact: true })).toHaveCount(0);
    await slettet;
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Barn', exact: true })).toBeVisible();
    await expect(page.getByLabel('Barnets navn', { exact: true })).toHaveValue('Test Barn');
    await expect(page.getByText('fødselsattest.pdf', { exact: true })).toHaveCount(0);
});
