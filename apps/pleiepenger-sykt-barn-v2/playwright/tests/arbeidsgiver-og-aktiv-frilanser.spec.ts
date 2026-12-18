import { expect, test } from '@playwright/test';

import {
    fyllUtArbeidssituasjon,
    gåTilArbeidssituasjon,
    gåVidere,
} from '../utils/soknadsflyt';
import { testAccessibility } from '../utils/testAccessibility';

test('sender arbeidsgiver og aktiv frilanser med arbeidstid i søknaden', async ({ page }) => {
    await gåTilArbeidssituasjon(page);
    await fyllUtArbeidssituasjon(page);

    await page
        .getByRole('radiogroup', { name: 'Jobber du som frilanser eller mottar du honorar?', exact: true })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();
    await page
        .getByRole('radiogroup', { name: 'Hva er din situasjon?', exact: true })
        .getByRole('radio', { name: 'Jeg jobber som frilanser', exact: true })
        .check();
    await page
        .getByRole('radiogroup', { name: /^Startet du som frilanser før/ })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();
    await page
        .getByRole('radiogroup', { name: 'Jobber du fortsatt som frilanser?', exact: true })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();
    const frilansNormalarbeidstid = page.getByRole('group', {
        name: 'Hvor mange timer jobber du normalt per uke som frilanser?',
        exact: true,
    });
    await frilansNormalarbeidstid.getByLabel('Timer', { exact: true }).fill('20');
    await frilansNormalarbeidstid.getByLabel('Minutter', { exact: true }).fill('0');
    await testAccessibility(page);
    await gåVidere(page);

    await expect(page.getByRole('heading', { name: 'Jobb i søknadsperioden', exact: true })).toBeVisible();
    await page
        .getByRole('radiogroup', {
            name: 'Hvilken situasjon gjelder for deg hos SNILL TORPEDO i søknadsperioden?',
            exact: true,
        })
        .getByRole('radio', { name: 'Jeg jobber ikke', exact: true })
        .check();
    await page
        .getByRole('radiogroup', {
            name: 'Hvilken situasjon gjelder for deg som frilanser i søknadsperioden?',
            exact: true,
        })
        .getByRole('radio', { name: 'Jeg jobber ikke', exact: true })
        .check();
    await gåVidere(page);

    await expect(page.getByRole('heading', { name: 'Omsorgstilbud i søknadsperioden', exact: true })).toBeVisible();
    await page.getByRole('radio', { name: 'Ja, i hele eller deler av perioden', exact: true }).check();
    await page.getByRole('radio', { name: 'Hver uke var lik', exact: true }).check();
    const mandag = page.getByTestId('fasteDager__monday');
    await mandag.getByLabel('Timer', { exact: true }).fill('2');
    await mandag.getByLabel('Minutter', { exact: true }).fill('0');
    await gåVidere(page);

    await expect(page.getByRole('heading', { name: 'Nattevåk og beredskap', exact: true })).toBeVisible();
    for (const question of [
        'Gjør barnets sykdom at du må være våken om nettene, slik at du ikke kan kan gå på jobb?',
        'Gjør barnets sykdom at du må være i beredskap, slik at du må være borte fra jobb?',
    ]) {
        await page
            .getByRole('radiogroup', { name: question, exact: true })
            .getByRole('radio', { name: 'Nei', exact: true })
            .check();
    }
    await gåVidere(page);

    await expect(page.getByRole('heading', { name: 'Medlemskap', exact: true })).toBeVisible();
    for (const question of [
        'Har du bodd i utlandet i hele eller deler av de siste 12 månedene?',
        'Planlegger du å bo i utlandet i hele eller deler av de neste 12 månedene?',
    ]) {
        await page
            .getByRole('radiogroup', { name: question, exact: true })
            .getByRole('radio', { name: 'Nei', exact: true })
            .check();
    }
    await gåVidere(page);
    await expect(page.getByRole('heading', { name: 'Last opp legeerklæring', exact: true })).toBeVisible();
    await gåVidere(page);

    await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
    await gåVidere(page);
    await page
        .getByRole('checkbox', {
            name: 'Jeg bekrefter at opplysningene jeg har gitt er riktige, og at jeg ikke har holdt tilbake opplysninger som har betydning for min rett til pleiepenger.',
            exact: true,
        })
        .check();

    const requestPromise = page.waitForRequest(
        (request) => request.method() === 'POST' && request.url().endsWith('/pleiepenger-sykt-barn/innsending'),
    );
    await gåVidere(page);
    const payload = (await requestPromise).postDataJSON();

    expect(payload.frilans).toMatchObject({
        harInntektSomFrilanser: true,
        type: 'FRILANS',
        arbeidsforhold: {
            normalarbeidstid: { timerPerUkeISnitt: 'PT20H0M' },
            arbeidIPeriode: { type: 'ARBEIDER_IKKE' },
        },
    });
    expect(payload.arbeidsgivere).toContainEqual(
        expect.objectContaining({
            navn: 'SNILL TORPEDO',
            organisasjonsnummer: '123456789',
            erAnsatt: true,
            arbeidsforhold: {
                normalarbeidstid: { timerPerUkeISnitt: 'PT37H30M' },
                arbeidIPeriode: { type: 'ARBEIDER_IKKE' },
            },
        }),
    );
});
