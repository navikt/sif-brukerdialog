import { expect, type Locator, type Page } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';
import { setScenario } from './scenario';

export const åpneSøknad = async (page: Page, scenario: ScenarioType = ScenarioType.default) => {
    await setScenario(page, scenario);
    await page.goto('/');
};

/** Datofeltet lagrer verdien i skjemaet først ved blur, så blur før neste handling. */
export const fyllDato = async (felt: Locator, dato: string) => {
    await felt.fill(dato);
    await felt.blur();
};

export const velgJa = async (page: Page, spørsmål: string | RegExp) => {
    await page.getByRole('radiogroup', { name: spørsmål }).getByRole('radio', { name: 'Ja', exact: true }).check();
};

export const velgNei = async (page: Page, spørsmål: string | RegExp) => {
    await page.getByRole('radiogroup', { name: spørsmål }).getByRole('radio', { name: 'Nei', exact: true }).check();
};

export const forventSteg = async (page: Page, tittel: string) => {
    await expect(page.getByRole('heading', { name: tittel, exact: true, level: 1 })).toBeVisible();
};

export const gåTilNesteSteg = async (page: Page) => {
    await page.getByRole('button', { name: 'Neste steg' }).click();
};

/** Går direkte til et tidligere, fullført steg via stegindikatoren. */
export const gåTilSteg = async (page: Page, tittel: string) => {
    await page.getByRole('button', { name: /Vis alle steg/ }).click();
    await page.getByRole('link', { name: tittel, exact: true }).click();
    await forventSteg(page, tittel);
};

export const startSøknad = async (page: Page) => {
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Start søknad' }).click();
    await forventSteg(page, 'Om barnet');
};

export const svarOmBarnet = async (page: Page) => {
    await page.getByRole('radiogroup', { name: 'Hvilket barn gjelder søknaden?' }).getByRole('radio').first().check();
    await gåTilNesteSteg(page);
    await forventSteg(page, 'Om opplæringen');
};

export const velgKursholder = async (page: Page) => {
    await page.getByLabel('Hvor foregår opplæringen?').fill('Ahus');
    await page.getByRole('option', { name: 'Ahus (Akershus universitetssykehus)', exact: true }).click();
};

export const velgKursmodus = async (page: Page, modus: 'Enkeltdag' | 'Sammenhengende periode') => {
    await page
        .getByRole('radiogroup', { name: 'Gjelder søknaden enkeltdag eller sammenhengende periode?' })
        .getByRole('radio', { name: modus, exact: true })
        .check();
};

export const fyllUtKursperiode = async (page: Page, fra: string, til: string) => {
    await fyllDato(page.getByLabel('Fra og med', { exact: true }), fra);
    await fyllDato(page.getByLabel('Til og med', { exact: true }), til);
};

export const svarNeiPåReiseFerieOgUtland = async (page: Page) => {
    await velgNei(page, /Er noen av dagene i perioden/);
    await velgNei(page, 'Skal du ha ferie i løpet av søknadsperioden?');
    await velgNei(page, /Oppholder du deg i utlandet i noen av dagene/);
};

export const fyllUtKurs = async (page: Page) => {
    await velgKursholder(page);
    await velgKursmodus(page, 'Sammenhengende periode');
    await fyllUtKursperiode(page, '02.03.2026', '06.03.2026');
    await svarNeiPåReiseFerieOgUtland(page);
    await gåTilNesteSteg(page);
    await forventSteg(page, 'Din arbeidssituasjon');
};

export const fyllUtArbeidssituasjonMedAktivtAnsattforhold = async (page: Page) => {
    await velgJa(page, /Stemmer det at du er ansatt hos/);
    const normalarbeidstid = page.getByRole('group', { name: /Hvor mange timer jobber du normalt/ });
    await normalarbeidstid.getByLabel('Timer', { exact: true }).fill('37');
    await normalarbeidstid.getByLabel('Minutter', { exact: true }).fill('30');
    await velgNei(page, 'Er du frilanser i perioden du søker for?');
    await velgNei(page, 'Er du selvstendig næringsdrivende i perioden du søker for?');
    await velgNei(page, /Har du jobbet som arbeidstaker eller frilanser i et annet EØS-land/);
    await velgNei(page, /Har du jobbet som selvstendig næringsdrivende i et annet EØS-land/);
    await gåTilNesteSteg(page);
    await forventSteg(page, 'Fravær i søknadsperioden');
};

export const velgFravær = async (page: Page, fravær: 'helt borte' | 'delvis borte') => {
    const svar =
        fravær === 'helt borte'
            ? 'Jeg er helt borte fra jobb fordi jeg er på opplæring'
            : 'Jeg er delvis borte fra jobb fordi jeg er på opplæring';
    await page
        .getByRole('radiogroup', { name: /Hvor mye fravær har du hos SNODIG FISKER/ })
        .getByRole('radio', { name: svar, exact: true })
        .check();
};

export const registrerArbeidstidOgGåTilMedlemskap = async (page: Page) => {
    await velgFravær(page, 'helt borte');
    await gåTilNesteSteg(page);
    await forventSteg(page, 'Medlemskap i folketrygden');
};

/** Går fra arbeidstid tilbake til arbeidssituasjon, svarer nei på ansettelsen og havner på medlemskap. */
export const gåTilbakeOgFjernAnsattforhold = async (page: Page) => {
    await gåTilSteg(page, 'Din arbeidssituasjon');
    await velgNei(page, /Stemmer det at du er ansatt hos/);
    await velgNei(page, 'Utøvde du verneplikt på tidspunktet du søker opplæringspenger fra?');
    await gåTilNesteSteg(page);
    await forventSteg(page, 'Medlemskap i folketrygden');
};

export const fyllUtMedlemskap = async (page: Page) => {
    await velgNei(page, 'Har du bodd i utlandet i hele eller deler av de siste 12 månedene?');
    await velgNei(page, 'Planlegger du å bo i utlandet i hele eller deler av de neste 12 månedene?');
    await gåTilNesteSteg(page);
    await forventSteg(page, 'Dokumentasjon på nødvendig opplæring');
};

export const fyllUtDokumentasjon = async (page: Page) => {
    await velgNei(page, 'Skal du ettersende vedlegg?');
    await gåTilNesteSteg(page);
    await forventSteg(page, 'Oppsummering');
};

/** Bekrefter, sender søknaden og returnerer request-body-en som ble sendt. */
export const sendSøknad = async (page: Page) => {
    await page.getByRole('checkbox').check();
    const request = page.waitForRequest(
        (req) => req.method() === 'POST' && req.url().includes('/opplaringspenger/innsending'),
    );
    await page.getByRole('button', { name: 'Send søknad' }).click();
    return (await request).postDataJSON();
};
