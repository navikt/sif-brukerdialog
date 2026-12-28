import { expect, Page } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';
import { setScenario } from './scenario';
import { setNow } from './setNow';

const submit = async (page: Page) => page.locator('button[type="submit"]').click();

export const gåTilSøknadsperiode = async (page: Page, scenario = ScenarioType.default) => {
    await setNow(page);
    await setScenario(page, scenario);
    await page.goto('/');
    await page.getByRole('checkbox').check();
    await submit(page);
    await expect(page.getByRole('heading', { name: 'Barn', exact: true })).toBeVisible();
    await page.getByRole('radio').first().check();
    await submit(page);
    await expect(page.getByRole('heading', { name: 'Perioden med pleiepenger', exact: true })).toBeVisible();
};

export const fyllUtSøknadsperiode = async (page: Page) => {
    await page.getByLabel('Fra og med', { exact: true }).fill('01.06.2026');
    await page.getByLabel('Til og med', { exact: true }).fill('30.06.2026');
    await page
        .getByRole('radiogroup', { name: 'Skal du reise til utlandet i perioden du søker for?', exact: true })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();
    await page
        .getByRole('radiogroup', { name: 'Skal du ha ferie i perioden du søker for?', exact: true })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();
};

export const gåTilArbeidssituasjon = async (page: Page, scenario = ScenarioType.default) => {
    await gåTilSøknadsperiode(page, scenario);
    await fyllUtSøknadsperiode(page);
    await submit(page);
    await expect(page.getByRole('heading', { name: 'Arbeidssituasjonen din', exact: true })).toBeVisible();
};

export const fyllUtArbeidssituasjon = async (page: Page) => {
    await page
        .getByRole('radiogroup', {
            name: 'Stemmer det at du er ansatt hos SNILL TORPEDO i perioden du søker for?',
            exact: true,
        })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();

    const tidGroup = page.getByRole('group', { name: 'Hvor mange timer jobber du normalt per uke hos SNILL TORPEDO?' });
    await tidGroup.getByLabel('Timer', { exact: true }).fill('37');
    await tidGroup.getByLabel('Minutter', { exact: true }).fill('30');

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
};

export const gåTilArbeidstid = async (page: Page, scenario = ScenarioType.default) => {
    await gåTilArbeidssituasjon(page, scenario);
    await fyllUtArbeidssituasjon(page);
    await submit(page);
    await expect(page.getByRole('heading', { name: 'Jobb i søknadsperioden', exact: true })).toBeVisible();
};

export const gåTilOmsorgstilbud = async (page: Page, scenario = ScenarioType.default) => {
    await gåTilArbeidstid(page, scenario);
    await page
        .getByRole('radiogroup', {
            name: 'Hvilken situasjon gjelder for deg hos SNILL TORPEDO i søknadsperioden?',
            exact: true,
        })
        .getByRole('radio', { name: 'Jeg jobber ikke', exact: true })
        .check();
    await submit(page);
    await expect(page.getByRole('heading', { name: 'Omsorgstilbud i søknadsperioden', exact: true })).toBeVisible();
};

export const gåTilNattevåkOgBeredskap = async (page: Page, scenario = ScenarioType.default) => {
    await gåTilOmsorgstilbud(page, scenario);
    await page.getByRole('radio', { name: 'Ja, i hele eller deler av perioden', exact: true }).check();
    await page.getByRole('radio', { name: 'Hver uke var lik', exact: true }).check();
    const mandag = page.getByTestId('fasteDager__monday');
    await mandag.getByLabel('Timer', { exact: true }).fill('2');
    await mandag.getByLabel('Minutter', { exact: true }).fill('0');
    await submit(page);
    await expect(page.getByRole('heading', { name: 'Nattevåk og beredskap', exact: true })).toBeVisible();
};

export const gåTilMedlemskap = async (page: Page, scenario = ScenarioType.default) => {
    await gåTilNattevåkOgBeredskap(page, scenario);
    for (const question of [
        'Gjør barnets sykdom at du må være våken om nettene, slik at du ikke kan kan gå på jobb?',
        'Gjør barnets sykdom at du må være i beredskap, slik at du må være borte fra jobb?',
    ]) {
        await page
            .getByRole('radiogroup', { name: question, exact: true })
            .getByRole('radio', { name: 'Nei', exact: true })
            .check();
    }
    await submit(page);
    await expect(page.getByRole('heading', { name: 'Medlemskap', exact: true })).toBeVisible();
};

export const gåTilLegeerklæring = async (page: Page, scenario = ScenarioType.default) => {
    await gåTilMedlemskap(page, scenario);
    for (const question of [
        'Har du bodd i utlandet i hele eller deler av de siste 12 månedene?',
        'Planlegger du å bo i utlandet i hele eller deler av de neste 12 månedene?',
    ]) {
        await page
            .getByRole('radiogroup', { name: question, exact: true })
            .getByRole('radio', { name: 'Nei', exact: true })
            .check();
    }
    await submit(page);
    await expect(page.getByRole('heading', { name: 'Last opp legeerklæring', exact: true })).toBeVisible();
};

export const gåVidere = submit;

export const velgSvar = async (page: Page, spørsmål: string, svar: string) =>
    page
        .getByRole('radiogroup', { name: spørsmål, exact: true })
        .getByRole('radio', { name: svar, exact: true })
        .check();

export const velgJa = async (page: Page, spørsmål: string) => velgSvar(page, spørsmål, 'Ja');

export const velgNei = async (page: Page, spørsmål: string) => velgSvar(page, spørsmål, 'Nei');

export const forventSteg = async (page: Page, tittel: string) =>
    expect(page.getByRole('heading', { name: tittel, exact: true })).toBeVisible();
