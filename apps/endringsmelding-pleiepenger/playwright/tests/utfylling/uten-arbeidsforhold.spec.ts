import { SøknadRoutes } from '@app/søknad/config/SøknadRoutes';
import { expect, test } from '@playwright/test';

import { routeUtils } from '../../utils/routeUtils';

test('arbeidstid-steget fungerer normalt når bruker ikke har arbeidsforhold', async ({ page }) => {
    await routeUtils.resumeFromRoute(page, SøknadRoutes.VELKOMMEN, 'uten-arbeidsforhold');

    await page.getByTestId('endreArbeidstid').check();
    await page.getByTestId('bekreft-label').click();
    await page.getByRole('main').getByTestId('typedFormikForm-submitButton').click();

    await expect(page).toHaveTitle('Arbeidstid - Endringsmelding for pleiepenger sykt barn');
    await expect(page.getByText('Ingen arbeidsforhold med registrert arbeidstid er tilgjengelig for endring.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Forrige steg' })).toBeVisible();
    await expect(page.getByRole('main').getByTestId('typedFormikForm-submitButton')).toBeVisible();

    await page.getByRole('main').getByTestId('typedFormikForm-submitButton').click();
    await expect(page).toHaveTitle('Oppsummering - Endringsmelding for pleiepenger sykt barn');
    await expect(page.getByRole('link', { name: 'Endre arbeidstid' })).toBeVisible();

    await page.getByRole('link', { name: 'Endre arbeidstid' }).click();
    await expect(page).toHaveTitle('Arbeidstid - Endringsmelding for pleiepenger sykt barn');
    await expect(page.getByRole('button', { name: 'Ok, gå til oppsummering' })).toBeVisible();
});
