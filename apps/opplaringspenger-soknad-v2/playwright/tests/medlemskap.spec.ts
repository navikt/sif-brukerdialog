import { expect, type Page, test } from '@playwright/test';

import { SøknadStepId } from '../../src/app/types/SoknadStepId';
import {
    åpneSøknad,
    forventSteg,
    fyllDato,
    fyllUtArbeidssituasjonMedAktivtAnsattforhold,
    fyllUtDokumentasjon,
    fyllUtKurs,
    gåTilNesteSteg,
    gåTilSteg,
    registrerArbeidstidOgGåTilMedlemskap,
    sendSøknad,
    startSøknad,
    svarOmBarnet,
    velgJa,
    velgNei,
} from '../utils/soknadsflyt';

const SISTE_12_MND = 'Utenlandsopphold siste 12 måneder';
const NESTE_12_MND = 'Utenlandsopphold neste 12 måneder';

const åpneOppholdsdialog = async (page: Page, tittel: string) => {
    await page
        .getByRole('group', { name: tittel, exact: true })
        .getByRole('button', { name: 'Legg til utenlandsopphold' })
        .click();
    return page.getByRole('dialog', { name: tittel });
};

const venterPåMellomlagring = (page: Page) =>
    page.waitForResponse(
        (response) =>
            response.request().method() === 'PUT' &&
            response.url().endsWith('/mellomlagring/OPPLARINGSPENGER') &&
            response.request().postDataJSON().resumeStepId === SøknadStepId.LEGEERKLÆRING &&
            response.ok(),
    );

test('gjenopptar medlemskap og sender begge utenlandsopphold', async ({ page }) => {
    // Oppholdene må ligge innenfor 12 måneder fra «i dag»
    await page.clock.setFixedTime(new Date('2026-03-15T12:00:00+01:00'));
    await åpneSøknad(page);
    await startSøknad(page);
    await svarOmBarnet(page);
    await fyllUtKurs(page);
    await fyllUtArbeidssituasjonMedAktivtAnsattforhold(page);
    await registrerArbeidstidOgGåTilMedlemskap(page);

    await velgJa(page, /Har du bodd i utlandet/);
    await velgNei(page, /Planlegger du å bo i utlandet/);

    const tidligere = await åpneOppholdsdialog(page, SISTE_12_MND);
    await tidligere.getByLabel('Velg land').selectOption('BHS');
    await fyllDato(tidligere.getByLabel('Fra og med'), '01.03.2025');
    await fyllDato(tidligere.getByLabel('Til og med'), '10.02.2026');
    await tidligere.getByRole('button', { name: 'Ok', exact: true }).click();
    await expect(tidligere.getByText(/velg startdato fra datovelgeren/)).toBeVisible();
    await fyllDato(tidligere.getByLabel('Fra og med'), '10.01.2026');
    await tidligere.getByRole('button', { name: 'Ok', exact: true }).click();
    await expect(tidligere).toBeHidden();

    const mellomlagret = venterPåMellomlagring(page);
    await gåTilNesteSteg(page);
    await mellomlagret;

    await page.goto('/');
    await forventSteg(page, 'Dokumentasjon på nødvendig opplæring');
    await gåTilSteg(page, 'Medlemskap i folketrygden');
    await expect(
        page.getByRole('radiogroup', { name: /Har du bodd i utlandet/ }).getByRole('radio', { name: 'Ja' }),
    ).toBeChecked();
    await expect(page.getByRole('link', { name: '- 10.02.2026: Bahamas' })).toBeVisible();
    await expect(
        page.getByRole('radiogroup', { name: /Planlegger du å bo i utlandet/ }).getByRole('radio', { name: 'Nei' }),
    ).toBeChecked();

    await velgJa(page, /Planlegger du å bo i utlandet/);
    const framtidig = await åpneOppholdsdialog(page, NESTE_12_MND);
    await framtidig.getByLabel('Velg land').selectOption('DNK');
    await fyllDato(framtidig.getByLabel('Fra og med'), '01.05.2026');
    await fyllDato(framtidig.getByLabel('Til og med'), '01.06.2026');
    await framtidig.getByRole('button', { name: 'Ok', exact: true }).click();
    await expect(framtidig).toBeHidden();

    await gåTilNesteSteg(page);
    await fyllUtDokumentasjon(page);
    await expect(page.getByRole('listitem').filter({ hasText: 'Bahamas' })).toContainText(
        '10. januar 2026 - 10. februar 2026',
    );
    await expect(page.getByRole('listitem').filter({ hasText: 'Danmark' })).toContainText('1. mai 2026 - 1. juni 2026');

    const body = await sendSøknad(page);

    expect(body.medlemskap).toEqual({
        harBoddIUtlandetSiste12Mnd: true,
        skalBoIUtlandetNeste12Mnd: true,
        utenlandsoppholdSiste12Mnd: [
            { fraOgMed: '2026-01-10', tilOgMed: '2026-02-10', landkode: 'BHS', landnavn: 'Bahamas' },
        ],
        utenlandsoppholdNeste12Mnd: [
            { fraOgMed: '2026-05-01', tilOgMed: '2026-06-01', landkode: 'DNK', landnavn: 'Danmark' },
        ],
    });
});
