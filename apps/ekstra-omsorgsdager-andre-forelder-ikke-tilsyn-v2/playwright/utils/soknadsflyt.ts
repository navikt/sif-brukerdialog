import { expect, type Page } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';
import { setScenario } from './scenario';
import { testAccessibility } from './testAccessibility';

export const annenForelder = {
    navn: 'Test Forelder',
    fnr: '31929198533',
};

export const startSøknad = async (page: Page, scenario: ScenarioType = ScenarioType.default) => {
    await setScenario(page, scenario);
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Hei TEST', level: 2 })).toBeVisible();
    await testAccessibility(page);
    await page.getByLabel('Jeg bekrefter at jeg vil svare så riktig som jeg kan.').check();
    await page.getByRole('button', { name: 'Start søknad' }).click();
    await expect(page.getByRole('heading', { name: 'Om den andre forelderen', level: 1 })).toBeVisible();
};

export const fyllUtAnnenForelder = async (page: Page) => {
    await page
        .getByLabel('Skriv inn fødselsnummeret til den andre forelderen, 11 siffer')
        .fill(annenForelder.fnr);
    await page.getByLabel('Skriv inn navnet til den andre forelderen').fill(annenForelder.navn);
    await testAccessibility(page);
    await page.getByRole('button', { name: 'Neste steg', exact: true }).click();
    await expect(
        page.getByRole('heading', { name: 'Den andre forelderens situasjon', level: 1 }),
    ).toBeVisible();
};

export const fyllUtSituasjonMedKjentSluttdato = async (page: Page) => {
    await page.getByRole('radio', { name: 'Sykdom, skade eller funksjonhemming' }).check();
    await page
        .getByLabel('Beskriv hva som gjør at den andre forelderen ikke kan ha tilsyn med barn:')
        .fill('Langvarig sykdom');
    await page.getByLabel('Fra', { exact: true }).fill('01.01.2026');
    await page.getByLabel('Til', { exact: true }).fill('31.12.2026');
    await testAccessibility(page);
    await page.getByRole('button', { name: 'Neste steg', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Om barn', level: 1 })).toBeVisible();
};

export const fyllUtSituasjonMedUkjentSluttdato = async (page: Page) => {
    await page.getByRole('radio', { name: 'Innlagt i helseinstitusjon' }).check();
    await page.getByLabel('Fra', { exact: true }).fill('01.01.2026');
    await page.getByLabel('Jeg vet ikke hvor lenge perioden vil vare').check();
    await page.getByRole('radiogroup', { name: 'Er perioden på minst 6 måneder?' }).getByLabel('Nei').check();
    await testAccessibility(page);
    await page.getByRole('button', { name: 'Neste steg', exact: true }).click();
};

export const leggTilAnnetBarn = async (page: Page) => {
    await page.getByRole('button', { name: 'Legg til barn' }).click();
    const dialog = page.getByRole('dialog', { name: 'Legg til barn' });
    await dialog.getByLabel('Barnets navn').fill('Gamma Foster');
    await dialog.getByLabel('Barnets fødselsnummer/D-nummer').fill('18897699792');
    await testAccessibility(page);
    await dialog.getByRole('button', { name: 'Ok', exact: true }).click();
};

export const gåTilOppsummering = async (page: Page) => {
    await page.getByRole('button', { name: 'Neste steg', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Oppsummering', level: 1 })).toBeVisible();
    await testAccessibility(page);
};

export const bekreftOgSend = async (page: Page) => {
    await page
        .getByRole('checkbox', {
            name: 'Jeg bekrefter at opplysningene jeg har gitt er riktige, og at jeg ikke har holdt tilbake opplysninger som har betydning for min rett til omsorgsdager.',
        })
        .check();
    const requestPromise = page.waitForRequest('**/omsorgspenger-midlertidig-alene/innsending');
    await page.getByRole('button', { name: 'Send søknad', exact: true }).click();
    const requestBody = (await requestPromise).postDataJSON();
    expect(requestBody.id).toEqual(expect.any(String));
    expect(requestBody.harBekreftetOpplysninger).toBe(true);
    await expect(
        page.getByRole('heading', { name: 'Vi har mottatt søknad om ekstra omsorgsdager', level: 1 }),
    ).toBeVisible();
    await testAccessibility(page);
    return requestBody;
};
