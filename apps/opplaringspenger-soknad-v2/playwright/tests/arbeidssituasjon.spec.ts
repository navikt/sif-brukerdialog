import { expect, type Page, test } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';
import { åpneSøknad, fyllUtKurs, gåTilNesteSteg, startSøknad, svarOmBarnet, velgJa, velgNei } from '../utils/soknadsflyt';

const FRILANSER_SPØRSMÅL = 'Er du frilanser i perioden du søker for?';
const NORMALTIMER_FRILANS = 'Hvor mange timer jobber du normalt per uke som frilanser når du ikke har fravær?';
const getNormalarbeidstidFrilans = (page: Page) =>
    page.getByRole('group', { name: NORMALTIMER_FRILANS, exact: true });

const gåTilArbeidssituasjon = async (page: Page, scenario?: ScenarioType) => {
    await åpneSøknad(page, scenario);
    await startSøknad(page);
    await svarOmBarnet(page);
    await fyllUtKurs(page);
};

const fyllInnFrilansStartdato = async (page: Page, dato: string) => {
    const felt = page.getByLabel('Når startet du å jobbe som frilanser?', { exact: true });
    await felt.fill(dato);
    await felt.blur();
};

test('viser registrerte frilansoppdrag og spør om normaltimer først når startdatoen er oppgitt', async ({ page }) => {
    await gåTilArbeidssituasjon(page, ScenarioType.frilansoppdrag);

    await expect(page.getByText('HÅRREISENDE FRISØR', { exact: true })).toBeVisible();
    await expect(page.getByText('Periode: fra 16. sep. 2025 - pågående')).toBeVisible();
    await expect(page.getByRole('radiogroup', { name: FRILANSER_SPØRSMÅL })).toBeHidden();

    await velgJa(page, 'Jobber du fortsatt som frilanser?');
    await expect(getNormalarbeidstidFrilans(page)).toBeHidden();

    await fyllInnFrilansStartdato(page, '16.09.2025');
    await expect(getNormalarbeidstidFrilans(page)).toBeVisible();
});

test('beholder frilanssvarene når brukeren svarer nei og deretter ja igjen', async ({ page }) => {
    await gåTilArbeidssituasjon(page);

    await velgJa(page, FRILANSER_SPØRSMÅL);
    await fyllInnFrilansStartdato(page, '01.09.2025');
    await velgJa(page, 'Jobber du fortsatt som frilanser?');
    await getNormalarbeidstidFrilans(page).getByLabel('Timer', { exact: true }).fill('20');
    await getNormalarbeidstidFrilans(page).getByLabel('Minutter', { exact: true }).fill('0');

    await velgNei(page, FRILANSER_SPØRSMÅL);
    await velgJa(page, FRILANSER_SPØRSMÅL);

    await expect(page.getByLabel('Når startet du å jobbe som frilanser?', { exact: true })).toHaveValue('01.09.2025');
    await expect(getNormalarbeidstidFrilans(page).getByLabel('Timer', { exact: true })).toHaveValue('20');
    await expect(getNormalarbeidstidFrilans(page).getByLabel('Minutter', { exact: true })).toHaveValue('0');
});

test('viser tidligste tillatte dato når frilansoppdraget startet for mer enn 50 år siden', async ({ page }) => {
    await gåTilArbeidssituasjon(page);
    await velgJa(page, FRILANSER_SPØRSMÅL);
    await fyllInnFrilansStartdato(page, '01.01.1960');

    await gåTilNesteSteg(page);

    await expect(page.getByRole('link', { name: /^Datoen kan ikke være før \d{2}\.\d{2}\.\d{4}\.$/ })).toBeVisible();
});

test('viser feilmelding, ikke «ingen arbeidsgivere», når henting av arbeidsforhold feiler', async ({ page }) => {
    await gåTilArbeidssituasjon(page, ScenarioType.arbeidsgivereFeiler);

    // React Query prøver på nytt tre ganger før feilen vises
    await expect(page.getByText('Hent arbeidsforhold feilet')).toBeVisible({ timeout: 15_000 });
    await expect(
        page.getByText('Vi har ikke funnet noen arbeidsgivere registrert på deg i AA-registeret.'),
    ).toBeHidden();
});
