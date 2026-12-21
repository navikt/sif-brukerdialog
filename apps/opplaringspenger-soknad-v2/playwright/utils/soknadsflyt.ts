import { expect, type Page } from '@playwright/test';

export const startSøknad = async (page: Page) => {
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Start søknad' }).click();
    await expect(page.getByRole('heading', { name: 'Om barnet', exact: true, level: 1 })).toBeVisible();
};

export const svarOmBarnet = async (page: Page) => {
    const barn = page.getByRole('radiogroup', { name: 'Hvilket barn gjelder søknaden?' });
    await barn.getByRole('radio').first().check();
    await page.getByRole('button', { name: 'Neste steg' }).click();
    await expect(page.getByRole('heading', { name: 'Om opplæringen', level: 1 })).toBeVisible();
};

const velgNei = async (page: Page, name: string | RegExp) => {
    const gruppe = page.getByRole('radiogroup', { name });
    await gruppe.getByRole('radio', { name: 'Nei' }).check();
};

export const velgKursholder = async (page: Page) => {
    await page.getByLabel('Hvor foregår opplæringen?').fill('Ahus');
    await page.getByRole('option', { name: 'Ahus (Akershus universitetssykehus)', exact: true }).click();
};

export const fyllUtKurs = async (page: Page) => {
    await velgKursholder(page);
    await page
        .getByRole('radiogroup', {
            name: 'Gjelder søknaden enkeltdag eller sammenhengende periode?',
        })
        .getByRole('radio', { name: 'Sammenhengende periode' })
        .check();
    await page.getByLabel('Fra og med').fill('02.03.2026');
    await page.getByLabel('Til og med').fill('06.03.2026');
    await velgNei(page, /Er noen av dagene i perioden/);
    await velgNei(page, 'Skal du ha ferie i løpet av søknadsperioden?');
    await velgNei(page, /Oppholder du deg i utlandet i noen av dagene/);
    await page.getByRole('button', { name: 'Neste steg' }).click();
    await expect(page.getByRole('heading', { name: 'Din arbeidssituasjon', level: 1 })).toBeVisible();
};

export const fyllUtArbeidssituasjonMedAktivtAnsattforhold = async (page: Page) => {
    const ansatt = page.getByRole('radiogroup', { name: /Stemmer det at du er ansatt hos/ });
    await ansatt.getByRole('radio', { name: 'Ja' }).check();
    await page.getByLabel(/Hvor mange timer jobber du normalt/).fill('37,5');
    await velgNei(page, 'Er du frilanser i perioden du søker for?');
    await velgNei(page, 'Er du selvstendig næringsdrivende i perioden du søker for?');
    await velgNei(
        page,
        /Har du jobbet som arbeidstaker eller frilanser i et annet EØS-land/,
    );
    await velgNei(
        page,
        /Har du jobbet som selvstendig næringsdrivende i et annet EØS-land/,
    );
    await page.getByRole('button', { name: 'Neste steg' }).click();
    await expect(page.getByRole('heading', { name: 'Fravær i søknadsperioden', level: 1 })).toBeVisible();
};

export const registrerArbeidstidOgGåTilMedlemskap = async (page: Page) => {
    await page
        .getByRole('radiogroup', { name: /Hvor mye fravær har du hos SNODIG FISKER/ })
        .getByRole('radio', { name: 'Jeg er helt borte fra jobb fordi jeg er på opplæring' })
        .check();
    await page.getByRole('button', { name: 'Neste steg' }).click();
    await expect(
        page.getByRole('heading', { name: 'Medlemskap i folketrygden', level: 1 }),
    ).toBeVisible();
};

export const fjernAktivtArbeidsforholdOgHoppOverArbeidstid = async (page: Page) => {
    await page.getByRole('button', { name: 'Forrige steg' }).click();
    await page.getByRole('button', { name: 'Forrige steg' }).click();
    await page
        .getByRole('radiogroup', { name: /Stemmer det at du er ansatt hos/ })
        .getByRole('radio', { name: 'Nei' })
        .check();
    await velgNei(page, 'Utøvde du verneplikt på tidspunktet du søker opplæringspenger fra?');
    await page.getByRole('button', { name: 'Neste steg' }).click();
    await expect(
        page.getByRole('heading', { name: 'Medlemskap i folketrygden', level: 1 }),
    ).toBeVisible();
};

export const fyllUtMedlemskap = async (page: Page) => {
    await velgNei(
        page,
        'Har du bodd i utlandet i hele eller deler av de siste 12 månedene?',
    );
    await velgNei(
        page,
        'Planlegger du å bo i utlandet i hele eller deler av de neste 12 månedene?',
    );
    await page.getByRole('button', { name: 'Neste steg' }).click();
    await expect(
        page.getByRole('heading', { name: 'Dokumentasjon på nødvendig opplæring', level: 1 }),
    ).toBeVisible();
};

export const fyllUtDokumentasjon = async (page: Page) => {
    await velgNei(page, 'Skal du ettersende vedlegg?');
    await page.getByRole('button', { name: 'Neste steg' }).click();
    await expect(page.getByRole('heading', { name: 'Oppsummering', level: 1 })).toBeVisible();
};
