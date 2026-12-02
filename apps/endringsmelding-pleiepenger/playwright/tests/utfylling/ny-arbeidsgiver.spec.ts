import { expect, test } from '@playwright/test';
import { SøknadRoutes } from '@app/søknad/config/SøknadRoutes';
import { routeUtils } from '../../utils/routeUtils';

test('test', async ({ page }) => {
    await routeUtils.resumeFromRoute(page, SøknadRoutes.VELKOMMEN, 'arbeidsgiver-ikke-i-sak');
    await page.getByTestId('endreArbeidstid').check();
    await page.getByTestId('bekreft-label').click();
    await page.getByRole('main').getByTestId('typedFormikForm-submitButton').click();

    await page.getByTestId('ukjentArbeidsforhold_a_947064642').getByLabel('Ja').check();
    await page
        .getByRole('group', { name: /Hvor mange timer og minutter jobber du/ })
        .getByLabel('Timer')
        .click();
    await page
        .getByRole('group', { name: /Hvor mange timer og minutter jobber du/ })
        .getByLabel('Timer')
        .fill('50');
    await page.getByLabel('Hovedinnhold').click();
    await page.getByTestId('ukjentArbeidsforhold_a_947064643').getByLabel('Nei').check();
    await page.getByRole('main').getByTestId('typedFormikForm-submitButton').click();

    await page.getByTestId('REDUSERT').check();
    await page.getByRole('button', { name: 'Vis flere uker' }).click();
    await page.getByRole('button', { name: 'Vis flere uker' }).click();
    await page.getByRole('button', { name: 'Vis flere uker' }).click();
    await page.getByRole('button', { name: 'Vis flere uker' }).click();
    await page.getByRole('button', { name: 'Vis flere uker' }).click();
    await page.getByTestId('aktivitet_a_947064642').getByLabel('Jeg ønsker å endre flere uker').check();
    await page.getByTestId('aktivitet_a_947064642').getByLabel('Velg alle uker i tabellen').click();
    await page.getByTestId('endre-flere-uker-button').click();
    await page.getByTestId('timer-verdi_hours').click();
    await page.getByTestId('timer-verdi_hours').fill('20');
    await page.getByRole('button', { name: 'Ok' }).click();
    await page.getByLabel('Endre uke 5 (29.01.2024 - 31.').click();
    await page.getByTestId('timer-verdi_hours').click();
    await page.getByTestId('timer-verdi_hours').fill('5');
    await page.getByRole('button', { name: 'Ok' }).click();
    await page.getByLabel('Endre uke 6 (06.02').first().click();
    await page.getByTestId('timer-verdi_hours').click();
    await page.getByTestId('timer-verdi_hours').fill('5');
    await page.getByRole('button', { name: 'Ok' }).click();
    await page.getByRole('main').getByTestId('typedFormikForm-submitButton').click();
    await page.getByText('Jeg bekrefter at').click();
    await page.getByRole('main').getByTestId('typedFormikForm-submitButton').click();
    await expect(page.getByRole('heading', { name: 'Melding om endring er lagt til saken din' })).toBeVisible();
});
