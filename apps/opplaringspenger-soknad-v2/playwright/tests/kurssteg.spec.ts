import { expect, type Page, test } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';
import { setScenario } from '../utils/scenario';
import {
    fyllUtArbeidssituasjonMedAktivtAnsattforhold,
    fyllUtDokumentasjon,
    fyllUtMedlemskap,
    registrerArbeidstidOgGåTilMedlemskap,
    startSøknad,
    svarOmBarnet,
    velgKursholder,
} from '../utils/soknadsflyt';

const gåTilKurssteg = async (page: Page) => {
    await setScenario(page, ScenarioType.default);
    await page.goto('/');
    await startSøknad(page);
    await svarOmBarnet(page);
};

const velgKursmodus = async (page: Page, label: 'Enkeltdag' | 'Sammenhengende periode') => {
    await velgKursholder(page);
    await page
        .getByRole('radiogroup', {
            name: 'Gjelder søknaden enkeltdag eller sammenhengende periode?',
        })
        .getByRole('radio', { name: label, exact: true })
        .check();
};

const svarJa = async (page: Page, name: string | RegExp) => {
    await page.getByRole('radiogroup', { name }).getByRole('radio', { name: 'Ja', exact: true }).check();
};

test('viser valideringsfeil for enkeltdager først etter forsøk på neste steg', async ({ page }) => {
    await gåTilKurssteg(page);
    await velgKursmodus(page, 'Enkeltdag');
    await page.getByRole('button', { name: 'Legg til ny dag', exact: true }).click();

    const datoFelter = page.getByLabel('Velg dato', { exact: true });
    await datoFelter.nth(0).fill('02.03.2026');
    await datoFelter.nth(1).fill('02.03.2026');
    await expect(page.getByText(/Du har oppgitt samme dato flere ganger/)).toHaveCount(0);

    await page.getByRole('button', { name: 'Neste steg' }).click();
    await expect(page.getByText(/Du har oppgitt samme dato flere ganger/).first()).toBeVisible();

    await datoFelter.nth(1).fill('03.03.2026');
    await page.getByRole('button', { name: 'Neste steg' }).click();
    await expect(page.getByRole('heading', { name: 'Din arbeidssituasjon', level: 1 })).toBeVisible();
});

test('registrerer, redigerer og fjerner kursopplysninger i dialoger', async ({ page }) => {
    await gåTilKurssteg(page);
    await velgKursmodus(page, 'Sammenhengende periode');
    await page.getByLabel('Fra og med', { exact: true }).fill('02.03.2026');
    await page.getByLabel('Til og med', { exact: true }).fill('06.03.2026');
    await page.getByRole('button', { name: 'Legg til ny periode', exact: true }).click();

    await page.getByRole('group', { name: 'Periode 2' }).getByLabel('Til og med', { exact: true }).fill('10.03.2026');
    await page.getByLabel('Fra og med', { exact: true }).nth(1).fill('09.03.2026');
    await page.getByLabel('Til og med', { exact: true }).nth(1).fill('10.03.2026');

    await svarJa(page, /Er noen av dagene i perioden/);
    await page.getByRole('button', { name: 'Legg til reisedag', exact: true }).click();
    let dialog = page.getByRole('dialog', { name: 'Dato', exact: true });
    await dialog.getByLabel('Velg dato', { exact: true }).fill('02.03.2026');
    await dialog.getByRole('button', { name: 'Legg til', exact: true }).click();
    await page.getByRole('link', { name: /02.03.2026/ }).click();
    dialog = page.getByRole('dialog', { name: 'Dato', exact: true });
    await dialog.getByLabel('Velg dato', { exact: true }).fill('03.03.2026');
    await dialog.getByRole('button', { name: 'Oppdater', exact: true }).click();
    await page.getByRole('button', { name: /Fjern.*03.03.2026/ }).click();
    await page.getByRole('button', { name: 'Legg til reisedag', exact: true }).click();
    dialog = page.getByRole('dialog', { name: 'Dato', exact: true });
    await dialog.getByLabel('Velg dato', { exact: true }).fill('04.03.2026');
    await dialog.getByRole('button', { name: 'Legg til', exact: true }).click();
    await page.getByLabel('Årsak for reisetid', { exact: true }).fill('Lang reisevei');

    await svarJa(page, 'Skal du ha ferie i løpet av søknadsperioden?');
    await page.getByRole('button', { name: 'Legg til ferie', exact: true }).click();
    dialog = page.getByRole('dialog', { name: 'Ferie', exact: true });
    await dialog.getByLabel('Fra og med', { exact: true }).fill('05.03.2026');
    await dialog.getByLabel('Til og med', { exact: true }).fill('05.03.2026');
    await dialog.getByRole('button', { name: 'Legg til', exact: true }).click();

    await svarJa(page, 'Oppholder du deg i utlandet i noen av dagene du søker for?');
    await page.getByRole('button', { name: 'Legg til utenlandsopphold', exact: true }).click();
    dialog = page.getByRole('dialog', { name: 'Utenlandsopphold', exact: true });
    await dialog.getByLabel('Velg land', { exact: true }).selectOption({ label: 'Sverige' });
    await dialog.getByLabel('Fra og med', { exact: true }).fill('06.03.2026');
    await dialog.getByLabel('Til og med', { exact: true }).fill('06.03.2026');
    await dialog.getByRole('button', { name: 'Legg til', exact: true }).click();

    await page.getByRole('button', { name: 'Neste steg' }).click();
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
    await page.getByLabel('Fra og med', { exact: true }).fill('02.03.2026');
    await page.getByLabel('Til og med', { exact: true }).fill('04.03.2026');
    for (const name of [
        /Er noen av dagene i perioden/,
        'Skal du ha ferie i løpet av søknadsperioden?',
        /Oppholder du deg i utlandet i noen av dagene/,
    ]) {
        await page.getByRole('radiogroup', { name }).getByRole('radio', { name: 'Nei', exact: true }).check();
    }
    await page.getByRole('button', { name: 'Neste steg' }).click();
    await fyllUtArbeidssituasjonMedAktivtAnsattforhold(page);

    await page
        .getByRole('radiogroup', { name: /Hvor mye fravær har du hos SNODIG FISKER/ })
        .getByRole('radio', { name: 'Jeg er delvis borte fra jobb fordi jeg er på opplæring', exact: true })
        .check();
    for (const dato of ['02.03.2026', '03.03.2026', '04.03.2026']) {
        const dag = page.getByRole('group', { name: new RegExp(`Timer med fravær ${dato}`) });
        await dag.getByLabel('Timer', { exact: true }).fill('1');
        await dag.getByLabel('Minutter', { exact: true }).fill('0');
    }
    await page.getByRole('button', { name: 'Neste steg' }).click();

    await page.getByRole('button', { name: 'Forrige steg' }).click();
    await page.getByRole('button', { name: 'Forrige steg' }).click();
    await page.getByRole('button', { name: 'Forrige steg' }).click();
    await expect(page.getByRole('heading', { name: 'Om opplæringen', level: 1 })).toBeVisible();
    await page.getByLabel('Fra og med', { exact: true }).fill('03.03.2026');
    await page.getByLabel('Til og med', { exact: true }).fill('05.03.2026');
    await page.getByRole('button', { name: 'Neste steg' }).click();
    await page.getByRole('button', { name: 'Neste steg' }).click();

    await expect(
        page.getByRole('group', {
            name: 'Timer med fravær 05.03.2026 på grunn av kurs og reise',
        }),
    ).toBeVisible();
    await page.getByRole('button', { name: 'Neste steg' }).click();
    await expect(
        page.getByText('Du må fylle ut tid med fravær for 05.03.2026 hos SNODIG FISKER.', { exact: true }),
    ).toBeVisible();
});

test('viser helgedagsvarsel og markerer reisedag utenfor periodene', async ({ page }) => {
    await gåTilKurssteg(page);
    await velgKursmodus(page, 'Sammenhengende periode');
    await page.getByLabel('Fra og med', { exact: true }).fill('07.03.2026');
    await page.getByLabel('Til og med', { exact: true }).fill('08.03.2026');
    await page.getByLabel('Til og med', { exact: true }).blur();
    await expect(page.getByText(/Du kan kun få utbetalt opplæringspenger for hverdager/)).toBeVisible();

    for (const name of [
        /Er noen av dagene i perioden/,
        'Skal du ha ferie i løpet av søknadsperioden?',
        /Oppholder du deg i utlandet i noen av dagene/,
    ]) {
        await page.getByRole('radiogroup', { name }).getByRole('radio', { name: 'Nei', exact: true }).check();
    }
    await page.getByRole('button', { name: 'Neste steg' }).click();
    await expect(page.getByRole('heading', { name: 'Din arbeidssituasjon', level: 1 })).toBeVisible();
    await page.getByRole('button', { name: 'Forrige steg' }).click();

    await page.getByLabel('Fra og med', { exact: true }).fill('02.03.2026');
    await page.getByLabel('Til og med', { exact: true }).fill('06.03.2026');
    await svarJa(page, /Er noen av dagene i perioden/);
    await page.getByRole('button', { name: 'Legg til reisedag', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Dato', exact: true });
    await dialog.getByLabel('Velg dato', { exact: true }).fill('02.03.2026');
    await dialog.getByRole('button', { name: 'Legg til', exact: true }).click();
    await page.getByLabel('Årsak for reisetid', { exact: true }).fill('Lang reisevei');

    await page
        .getByRole('radiogroup', { name: 'Skal du ha ferie i løpet av søknadsperioden?' })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();
    await page
        .getByRole('radiogroup', { name: /Oppholder du deg i utlandet i noen av dagene/ })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();
    await page.getByLabel('Fra og med', { exact: true }).fill('03.03.2026');
    await page.getByRole('button', { name: 'Neste steg' }).click();

    await expect(page.getByText(/Én reisedag er utenfor søknadsperioden/)).toBeVisible();
    await expect(page.getByTitle('Reisedag er utenfor søknadsperioden')).toBeVisible();

    await page.getByRole('link', { name: /02.03.2026/ }).click();
    await dialog.getByLabel('Velg dato', { exact: true }).fill('04.03.2026');
    await dialog.getByRole('button', { name: 'Oppdater', exact: true }).click();
    await page.getByRole('button', { name: 'Neste steg' }).click();
    await expect(page.getByRole('heading', { name: 'Din arbeidssituasjon', level: 1 })).toBeVisible();
});
