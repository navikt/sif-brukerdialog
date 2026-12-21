import { expect, type Page, test } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';
import { SøknadStepId } from '../../src/app/types/SoknadStepId';
import { setScenario } from '../utils/scenario';
import {
    fjernAktivtArbeidsforholdOgHoppOverArbeidstid,
    fyllUtArbeidssituasjonMedAktivtAnsattforhold,
    fyllUtDokumentasjon,
    fyllUtKurs,
    registrerArbeidstidOgGåTilMedlemskap,
    startSøknad,
    svarOmBarnet,
} from '../utils/soknadsflyt';
import { testAccessibility } from '../utils/testAccessibility';

const tidligereOpphold = {
    fraOgMed: '2026-01-10',
    tilOgMed: '2026-02-10',
    landkode: 'BHS',
    landnavn: 'Bahamas',
};
const framtidigOpphold = {
    fraOgMed: '2026-05-01',
    tilOgMed: '2026-06-01',
    landkode: 'DNK',
    landnavn: 'Danmark',
};

const åpneOppholdsdialog = async (page: Page, tittel: string) => {
    await page
        .getByRole('group', { name: tittel, exact: true })
        .getByRole('button', { name: 'Legg til utenlandsopphold' })
        .click();
    return page.getByRole('dialog', { name: tittel });
};

const tilDatofelt = (dato: string) => dato.split('-').reverse().join('.');

test('gjenopptar medlemskap og sender begge utenlandsopphold uten skjult arbeidstid', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-03-15T12:00:00+01:00'));
    await setScenario(page, ScenarioType.default);
    await page.goto('/');
    await startSøknad(page);
    await testAccessibility(page);
    await svarOmBarnet(page);
    await testAccessibility(page);
    await fyllUtKurs(page);
    await testAccessibility(page);
    await fyllUtArbeidssituasjonMedAktivtAnsattforhold(page);
    await testAccessibility(page);
    await registrerArbeidstidOgGåTilMedlemskap(page);
    await fjernAktivtArbeidsforholdOgHoppOverArbeidstid(page);
    await testAccessibility(page);
    const tidligere = page.getByRole('radiogroup', { name: /Har du bodd i utlandet/ });
    const framtidig = page.getByRole('radiogroup', { name: /Planlegger du å bo i utlandet/ });
    await tidligere.getByRole('radio', { name: 'Ja' }).check();
    await framtidig.getByRole('radio', { name: 'Nei' }).check();

    const tidligereDialog = await åpneOppholdsdialog(page, 'Utenlandsopphold siste 12 måneder');
    await tidligereDialog.getByLabel('Velg land').selectOption(tidligereOpphold.landkode);
    await tidligereDialog.getByLabel('Fra og med').fill('01.03.2025');
    await tidligereDialog.getByLabel('Til og med').fill(tilDatofelt(tidligereOpphold.tilOgMed));
    await tidligereDialog.getByRole('button', { name: 'Ok', exact: true }).click();
    await expect(tidligereDialog.getByText(/velg startdato fra datovelgeren/)).toBeVisible();
    await tidligereDialog.getByLabel('Fra og med').fill(tilDatofelt(tidligereOpphold.fraOgMed));
    await tidligereDialog.getByRole('button', { name: 'Ok', exact: true }).click();
    await expect(tidligereDialog).toBeHidden();

    const lagretMedlemskap = page.waitForResponse(
        (response) =>
            response.request().method() === 'PUT' &&
            response.url().endsWith('/mellomlagring/OPPLARINGSPENGER') &&
            response.request().postDataJSON().resumeStepId === SøknadStepId.LEGEERKLÆRING &&
            response.ok(),
    );
    await page.getByRole('button', { name: 'Neste steg' }).click();
    await lagretMedlemskap;
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Dokumentasjon på nødvendig opplæring', level: 1 })).toBeVisible();
    await page.getByRole('button', { name: 'Forrige steg' }).click();
    await expect(tidligere.getByRole('radio', { name: 'Ja' })).toBeChecked();
    await expect(page.getByText(tidligereOpphold.landnavn, { exact: true })).toBeVisible();
    await expect(framtidig.getByRole('radio', { name: 'Nei' })).toBeChecked();

    await framtidig.getByRole('radio', { name: 'Ja' }).check();
    const framtidigDialog = await åpneOppholdsdialog(page, 'Utenlandsopphold neste 12 måneder');
    await framtidigDialog.getByLabel('Velg land').selectOption(framtidigOpphold.landkode);
    await framtidigDialog.getByLabel('Fra og med').fill(tilDatofelt(framtidigOpphold.fraOgMed));
    await framtidigDialog.getByLabel('Til og med').fill(tilDatofelt(framtidigOpphold.tilOgMed));
    await framtidigDialog.getByRole('button', { name: 'Ok', exact: true }).click();
    await expect(framtidigDialog).toBeHidden();
    await testAccessibility(page);
    await page.getByRole('button', { name: 'Neste steg' }).click();
    await expect(page.getByRole('heading', { name: 'Dokumentasjon på nødvendig opplæring', level: 1 })).toBeVisible();
    await testAccessibility(page);
    await fyllUtDokumentasjon(page);
    await testAccessibility(page);
    await expect(page.getByRole('listitem').filter({ hasText: 'Bahamas' })).toContainText(
        '10. januar 2026 - 10. februar 2026',
    );
    await expect(page.getByRole('listitem').filter({ hasText: 'Danmark' })).toContainText('1. mai 2026 - 1. juni 2026');

    await page.getByRole('checkbox').check();
    const requestPromise = page.waitForRequest(
        (request) => request.method() === 'POST' && request.url().includes('/opplaringspenger/innsending'),
    );
    await page.getByRole('button', { name: 'Send søknad' }).click();
    const request = await requestPromise;
    const body = request.postDataJSON();

    expect(body).toMatchObject({
        språk: 'nb',
        harForståttRettigheterOgPlikter: true,
        harBekreftetOpplysninger: true,
        barn: expect.objectContaining({ aktørId: expect.any(String) }),
        kurs: expect.objectContaining({
            enkeltdagEllerPeriode: 'PERIODE',
            reise: { reiserUtenforKursdager: false },
        }),
        medlemskap: {
            harBoddIUtlandetSiste12Mnd: true,
            skalBoIUtlandetNeste12Mnd: true,
            utenlandsoppholdSiste12Mnd: [tidligereOpphold],
            utenlandsoppholdNeste12Mnd: [framtidigOpphold],
        },
        ettersendingAvVedlegg: {
            isValid: true,
            skalEttersendeVedlegg: false,
        },
        vedlegg: [],
    });
    expect(body.arbeidsgivere).toHaveLength(1);
    expect(body.arbeidsgivere[0]).toMatchObject({ erAnsatt: false });
    expect(body.arbeidsgivere[0].arbeidsforhold).toMatchObject({
        arbeidIPeriode: {
            jobberIPerioden: 'HELT_FRAVÆR',
            enkeltdagerFravær: expect.arrayContaining([expect.objectContaining({ tid: 'PT0H0M' })]),
        },
    });
    expect(body).not.toHaveProperty('frilans');
    await expect(page.getByRole('heading', { name: /Vi har mottatt søknad/ })).toBeVisible();
});
