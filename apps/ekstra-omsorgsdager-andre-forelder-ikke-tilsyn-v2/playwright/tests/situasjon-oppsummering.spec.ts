import { expect, type Page, test } from '@playwright/test';

import { fyllUtAnnenForelder, gåTilOppsummering, startSøknad } from '../utils/soknadsflyt';
import { testAccessibility } from '../utils/testAccessibility';

interface SituasjonScenario {
    navn: string;
    grunnLabel: string;
    oppsummeringLabel: string;
    beskrivelse?: string;
    vetIkkeTom: boolean;
    tillaterUkjentSluttdato: boolean;
    minstSeksMåneder?: boolean;
    forventetPeriode: RegExp;
}

const fraDato = '01.01.2026';
const tilDato = '31.12.2026';

const scenarioer: SituasjonScenario[] = [
    {
        navn: 'sykdom med kjent sluttdato',
        grunnLabel: 'Sykdom, skade eller funksjonhemming',
        oppsummeringLabel: 'Sykdom, skade eller funksjonhemming',
        beskrivelse: 'Langvarig sykdom',
        vetIkkeTom: false,
        tillaterUkjentSluttdato: true,
        forventetPeriode: /1\. jan\. 2026.*31\. des\. 2026/,
    },
    {
        navn: 'sykdom med ukjent sluttdato',
        grunnLabel: 'Sykdom, skade eller funksjonhemming',
        oppsummeringLabel: 'Sykdom, skade eller funksjonhemming',
        beskrivelse: 'Sykdom med ukjent varighet',
        vetIkkeTom: true,
        tillaterUkjentSluttdato: true,
        minstSeksMåneder: true,
        forventetPeriode: /1\. jan\. 2026.*Jeg vet ikke hvor lenge perioden vil være/,
    },
    {
        navn: 'helseinstitusjon med kjent sluttdato',
        grunnLabel: 'Innlagt i helseinstitusjon',
        oppsummeringLabel: 'Innlagt i helseinstitusjon',
        vetIkkeTom: false,
        tillaterUkjentSluttdato: true,
        forventetPeriode: /1\. jan\. 2026.*31\. des\. 2026/,
    },
    {
        navn: 'helseinstitusjon med ukjent sluttdato',
        grunnLabel: 'Innlagt i helseinstitusjon',
        oppsummeringLabel: 'Innlagt i helseinstitusjon',
        vetIkkeTom: true,
        tillaterUkjentSluttdato: true,
        minstSeksMåneder: false,
        forventetPeriode: /1\. jan\. 2026.*Jeg vet ikke hvor lenge perioden vil være/,
    },
    {
        navn: 'fengsel',
        grunnLabel: 'Fengsel',
        oppsummeringLabel: 'Fengsel',
        vetIkkeTom: false,
        tillaterUkjentSluttdato: false,
        forventetPeriode: /1\. jan\. 2026.*31\. des\. 2026/,
    },
    {
        navn: 'verneplikt',
        grunnLabel: 'Verneplikt',
        oppsummeringLabel: 'Utøver verneplikt',
        vetIkkeTom: false,
        tillaterUkjentSluttdato: false,
        forventetPeriode: /1\. jan\. 2026.*31\. des\. 2026/,
    },
    {
        navn: 'annet med kjent sluttdato',
        grunnLabel: 'Annet',
        oppsummeringLabel: 'Annet',
        beskrivelse: 'Forhold utenfor egen kontroll',
        vetIkkeTom: false,
        tillaterUkjentSluttdato: true,
        forventetPeriode: /1\. jan\. 2026.*31\. des\. 2026/,
    },
    {
        navn: 'annet med ukjent sluttdato',
        grunnLabel: 'Annet',
        oppsummeringLabel: 'Annet',
        beskrivelse: 'Forhold med ukjent varighet',
        vetIkkeTom: true,
        tillaterUkjentSluttdato: true,
        minstSeksMåneder: true,
        forventetPeriode: /1\. jan\. 2026.*Jeg vet ikke hvor lenge perioden vil være/,
    },
];

const fyllUtSituasjon = async (page: Page, scenario: SituasjonScenario) => {
    await page.getByRole('radio', { name: scenario.grunnLabel }).check();

    if (scenario.beskrivelse) {
        await page
            .getByLabel('Beskriv hva som gjør at den andre forelderen ikke kan ha tilsyn med barn:')
            .fill(scenario.beskrivelse);
    }

    await page.getByLabel('Fra', { exact: true }).fill(fraDato);
    const vetIkkeCheckbox = page.getByLabel('Jeg vet ikke hvor lenge perioden vil vare');
    await expect(vetIkkeCheckbox).toHaveCount(scenario.tillaterUkjentSluttdato ? 1 : 0);
    if (scenario.vetIkkeTom) {
        await vetIkkeCheckbox.check();
        await expect(page.getByLabel('Til', { exact: true })).toBeDisabled();
        await page
            .getByRole('radiogroup', { name: 'Er perioden på minst 6 måneder?' })
            .getByLabel(scenario.minstSeksMåneder ? 'Ja' : 'Nei')
            .check();
    } else {
        await page.getByLabel('Til', { exact: true }).fill(tilDato);
    }

    await page.getByRole('button', { name: 'Neste steg', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Om barn', level: 1 })).toBeVisible();
};

const verifiserOppsummering = async (page: Page, scenario: SituasjonScenario) => {
    const situasjon = page.getByRole('heading', {
        name: 'Den andre forelderens situasjon',
        level: 2,
    });
    await expect(situasjon).toBeVisible();
    await expect(page.getByText(scenario.oppsummeringLabel, { exact: true })).toBeVisible();
    await expect(page.getByText(scenario.forventetPeriode)).toBeVisible();

    const beskrivelseLabel = page.getByText('Beskrivelse av situasjonen:', { exact: true });
    if (scenario.beskrivelse) {
        await expect(beskrivelseLabel).toBeVisible();
        await expect(page.getByText(scenario.beskrivelse, { exact: true })).toBeVisible();
    } else {
        await expect(beskrivelseLabel).toHaveCount(0);
    }

    const varighetLabel = page.getByText(
        'Har du bekreftet at den andre forelderen ikke kan ha tilsyn med barn i en periode på minst 6 måneder?',
        { exact: true },
    );
    if (scenario.vetIkkeTom) {
        await expect(varighetLabel).toBeVisible();
        await expect(page.getByText(scenario.minstSeksMåneder ? 'Ja' : 'Nei', { exact: true })).toBeVisible();
    } else {
        await expect(varighetLabel).toHaveCount(0);
    }
    await testAccessibility(page);
};

for (const scenario of scenarioer) {
    test(`viser korrekt oppsummering for ${scenario.navn}`, async ({ page }) => {
        await startSøknad(page);
        await fyllUtAnnenForelder(page);
        await fyllUtSituasjon(page, scenario);
        await gåTilOppsummering(page);
        await verifiserOppsummering(page, scenario);
    });
}
