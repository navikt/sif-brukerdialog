import { expect, type Page, test } from '@playwright/test';

import {
    åpneSøknad,
    forventSteg,
    fyllDato,
    fyllUtArbeidssituasjonMedAktivtAnsattforhold,
    fyllUtDokumentasjon,
    fyllUtKursperiode,
    fyllUtMedlemskap,
    gåTilNesteSteg,
    gåTilSteg,
    registrerArbeidstidOgGåTilMedlemskap,
    startSøknad,
    svarNeiPåReiseFerieOgUtland,
    svarOmBarnet,
    velgFravær,
    velgJa,
    velgKursholder,
    velgKursmodus,
    velgNei,
} from '../utils/soknadsflyt';

const gåTilKurssteg = async (page: Page) => {
    await åpneSøknad(page);
    await startSøknad(page);
    await svarOmBarnet(page);
    await velgKursholder(page);
};

const leggTilReisedag = async (page: Page, dato: string) => {
    await page.getByRole('button', { name: 'Legg til reisedag', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Reisedager', exact: true });
    await fyllDato(dialog.getByLabel('Velg dato', { exact: true }), dato);
    await dialog.getByRole('button', { name: 'Legg til', exact: true }).click();
};

/** Klikk på reisedagen i lista har allerede åpnet dialogen. */
const endreReisedag = async (page: Page, nyDato: string) => {
    const dialog = page.getByRole('dialog', { name: 'Reisedager', exact: true });
    await fyllDato(dialog.getByLabel('Velg dato', { exact: true }), nyDato);
    await dialog.getByRole('button', { name: 'Oppdater', exact: true }).click();
};

const leggTilUtenlandsopphold = async (page: Page, land: string, fra: string, til: string) => {
    await page.getByRole('button', { name: 'Legg til utenlandsopphold', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Utenlandsopphold', exact: true });
    await dialog.getByLabel('Velg land', { exact: true }).selectOption({ label: land });
    await fyllDato(dialog.getByLabel('Fra og med', { exact: true }), fra);
    await fyllDato(dialog.getByLabel('Til og med', { exact: true }), til);
    await dialog.getByRole('button', { name: 'Legg til', exact: true }).click();
};

/** Dagen angis som gruppenavnet i fraværsuka, for eksempel «mandag 2. mars». */
const fyllInnFraværstimer = async (page: Page, dag: string, timer: string) => {
    const gruppe = page.getByRole('group', { name: dag, exact: true });
    await gruppe.getByLabel('Timer', { exact: true }).fill(timer);
    await gruppe.getByLabel('Minutt', { exact: true }).fill('0');
};

test('viser valideringsfeil for enkeltdager først etter forsøk på neste steg', async ({ page }) => {
    await gåTilKurssteg(page);
    await velgKursmodus(page, 'Enkeltdag');
    await page.getByRole('button', { name: 'Legg til ny dag', exact: true }).click();

    const datoFelter = page.getByLabel('Velg dato', { exact: true });
    // Ny dag får fokus i neste frame. Vent, så fokusflyttingen ikke avbryter utfyllingen av dag 1.
    await expect(datoFelter.nth(1)).toBeFocused();
    await fyllDato(datoFelter.nth(0), '02.03.2026');
    await fyllDato(datoFelter.nth(1), '02.03.2026');
    await expect(page.getByText(/Du har oppgitt samme dato flere ganger/)).toHaveCount(0);

    await gåTilNesteSteg(page);
    await expect(page.getByText(/Du har oppgitt samme dato flere ganger/).first()).toBeVisible();

    await fyllDato(datoFelter.nth(1), '03.03.2026');
    await gåTilNesteSteg(page);
    await forventSteg(page, 'Din arbeidssituasjon');
});

test('registrerer, redigerer og fjerner kursopplysninger i dialoger', async ({ page }) => {
    await gåTilKurssteg(page);
    await velgKursmodus(page, 'Sammenhengende periode');
    await fyllUtKursperiode(page, '02.03.2026', '06.03.2026');
    await page.getByRole('button', { name: 'Legg til ny periode', exact: true }).click();
    const periode2 = page.getByRole('group', { name: 'Periode 2' });
    await expect(periode2.getByLabel('Fra og med', { exact: true })).toBeFocused();
    await fyllDato(periode2.getByLabel('Fra og med', { exact: true }), '09.03.2026');
    await fyllDato(periode2.getByLabel('Til og med', { exact: true }), '10.03.2026');

    await velgJa(page, /Er noen av dagene i perioden/);
    await leggTilReisedag(page, '02.03.2026');
    await page.getByRole('link', { name: /02\.03\.2026/ }).click();
    await endreReisedag(page, '03.03.2026');
    await page.getByRole('button', { name: /Fjern.*03\.03\.2026/ }).click();
    await leggTilReisedag(page, '04.03.2026');
    await page.getByLabel('Årsak for reisetid', { exact: true }).fill('Lang reisevei');

    await velgJa(page, 'Skal du ha ferie i løpet av søknadsperioden?');
    await page.getByRole('button', { name: 'Legg til ferie', exact: true }).click();
    const feriedialog = page.getByRole('dialog', { name: 'Legg til ferie', exact: true });
    await feriedialog.getByRole('button', { name: 'Åpne datovelger' }).first().click();
    await expect(feriedialog.getByRole('button', { name: /^lørdag 7$/i })).toBeDisabled();
    await feriedialog.getByRole('button', { name: /^torsdag 5$/i }).click();
    await fyllDato(feriedialog.getByLabel('Til og med', { exact: true }), '05.03.2026');
    await feriedialog.getByRole('button', { name: 'Legg til', exact: true }).click();

    await velgJa(page, 'Oppholder du deg i utlandet i noen av dagene du søker for?');
    await leggTilUtenlandsopphold(page, 'Sverige', '06.03.2026', '06.03.2026');

    await gåTilNesteSteg(page);
    await fyllUtArbeidssituasjonMedAktivtAnsattforhold(page);
    await registrerArbeidstidOgGåTilMedlemskap(page);
    await fyllUtMedlemskap(page);
    await fyllUtDokumentasjon(page);

    await expect(page.getByText('4. mars 2026', { exact: true })).toBeVisible();
    await expect(page.getByText('5. mars 2026 - 5. mars 2026', { exact: true })).toBeVisible();
    await expect(page.getByText('6. mars 2026 - 6. mars 2026:', { exact: true })).toBeVisible();
    await expect(page.getByText('Sverige', { exact: true })).toBeVisible();
});

test('krever timer for en ny kursdato etter at arbeidsperioden er endret', async ({ page }) => {
    await gåTilKurssteg(page);
    await velgKursmodus(page, 'Sammenhengende periode');
    await fyllUtKursperiode(page, '02.03.2026', '04.03.2026');
    await svarNeiPåReiseFerieOgUtland(page);
    await gåTilNesteSteg(page);
    await fyllUtArbeidssituasjonMedAktivtAnsattforhold(page);

    await velgFravær(page, 'delvis borte');
    await fyllInnFraværstimer(page, 'mandag 2. mars', '1');
    await fyllInnFraværstimer(page, 'tirsdag 3. mars', '1');
    await fyllInnFraværstimer(page, 'onsdag 4. mars', '1');
    await gåTilNesteSteg(page);
    await forventSteg(page, 'Medlemskap i folketrygden');

    // Tilbake til kurssteget og flytt perioden én dag fram
    await gåTilSteg(page, 'Om opplæringen');
    await fyllUtKursperiode(page, '03.03.2026', '05.03.2026');
    await gåTilNesteSteg(page);
    await gåTilNesteSteg(page);

    await expect(page.getByRole('group', { name: 'torsdag 5. mars', exact: true })).toBeVisible();
    await gåTilNesteSteg(page);
    await expect(page.getByText('Du må fylle ut tid med fravær for 05.03.2026 hos SNODIG FISKER.')).toHaveCount(2);
});

test('viser helgedagsvarsel og markerer reisedag utenfor periodene', async ({ page }) => {
    await gåTilKurssteg(page);
    await velgKursmodus(page, 'Sammenhengende periode');
    await fyllUtKursperiode(page, '07.03.2026', '08.03.2026');
    await expect(page.getByText(/Du kan kun få utbetalt opplæringspenger for hverdager/)).toBeVisible();
    await fyllDato(page.getByLabel('Til og med', { exact: true }), '10.03.2026');

    await svarNeiPåReiseFerieOgUtland(page);
    await gåTilNesteSteg(page);
    await forventSteg(page, 'Din arbeidssituasjon');
    await gåTilSteg(page, 'Om opplæringen');

    await fyllUtKursperiode(page, '02.03.2026', '06.03.2026');
    await velgJa(page, /Er noen av dagene i perioden/);
    await leggTilReisedag(page, '02.03.2026');
    await page.getByLabel('Årsak for reisetid', { exact: true }).fill('Lang reisevei');
    await velgNei(page, 'Skal du ha ferie i løpet av søknadsperioden?');
    await velgNei(page, /Oppholder du deg i utlandet i noen av dagene/);

    // Reisedagen 02.03 havner utenfor når perioden flyttes
    await fyllDato(page.getByLabel('Fra og med', { exact: true }), '03.03.2026');
    await gåTilNesteSteg(page);
    await expect(page.getByRole('link', { name: 'Én reisedag er utenfor søknadsperioden' })).toBeVisible();

    await page.getByRole('link', { name: /Reisedag er utenfor søknadsperioden/ }).click();
    await endreReisedag(page, '04.03.2026');
    await gåTilNesteSteg(page);
    await forventSteg(page, 'Din arbeidssituasjon');
});
