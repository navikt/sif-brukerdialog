import { expect, test } from '@playwright/test';

import {
    fyllUtArbeidssituasjon,
    gåTilArbeidssituasjon,
    gåTilArbeidstid,
    gåTilLegeerklæring,
    gåTilMedlemskap,
    gåTilNattevåkOgBeredskap,
    gåTilOmsorgstilbud,
    gåTilSøknadsperiode,
    gåVidere,
} from '../utils/soknadsflyt';
import { testAccessibility } from '../utils/testAccessibility';

test('søknadsperiode rydder utenlandsopphold når svaret endres til nei', async ({ page }) => {
    await gåTilSøknadsperiode(page);
    await page.getByLabel('Fra og med', { exact: true }).fill('01.06.2026');
    await page.getByLabel('Til og med', { exact: true }).fill('30.06.2026');
    await page
        .getByRole('radiogroup', { name: 'Skal du reise til utlandet i perioden du søker for?', exact: true })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();
    await page
        .getByRole('radiogroup', { name: 'Skal du ha ferie i perioden du søker for?', exact: true })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();
    await gåVidere(page);
    await expect(
        page
            .getByText(
                'Du har svart ja til at du skal til utlandet i perioden med pleiepenger. Legg til minst ett utenlandsopphold.',
            )
            .first(),
    ).toBeVisible();

    await page
        .getByRole('radiogroup', { name: 'Skal du reise til utlandet i perioden du søker for?', exact: true })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();
    await expect(page.getByRole('button', { name: 'Legg til utenlandsopphold' })).toHaveCount(0);
    await testAccessibility(page);
    await gåVidere(page);
    await expect(page.getByRole('heading', { name: 'Arbeidssituasjonen din', exact: true })).toBeVisible();
});

test('arbeidssituasjon krever svar og går videre med en ansatt', async ({ page }) => {
    await gåTilArbeidssituasjon(page);
    await gåVidere(page);
    await expect(
        page
            .getByText('Du må svare ja eller nei på om du er ansatt hos SNILL TORPEDO i perioden du søker pleiepenger.')
            .first(),
    ).toBeVisible();

    await fyllUtArbeidssituasjon(page);
    await testAccessibility(page);
    await gåVidere(page);
    await expect(page.getByRole('heading', { name: 'Jobb i søknadsperioden', exact: true })).toBeVisible();
});

test('arbeidstid støtter redusert arbeid med samme timer hver uke', async ({ page }) => {
    await gåTilArbeidstid(page);
    await page
        .getByRole('radiogroup', {
            name: 'Hvilken situasjon gjelder for deg hos SNILL TORPEDO i søknadsperioden?',
            exact: true,
        })
        .getByRole('radio', { name: 'Jeg kombinerer delvis jobb med pleiepenger', exact: true })
        .check();
    await page
        .getByRole('radiogroup', {
            name: 'Jobber du like mye hver uke hos SNILL TORPEDO i perioden?',
            exact: true,
        })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();
    await gåVidere(page);
    await expect(
        page.getByText('Du må oppgi hvor mange timer og minutter du jobber hos SNILL TORPEDO.').first(),
    ).toBeVisible();

    const tidGroup = page.getByRole('group', { name: 'Hvor mange timer jobber du' });
    await tidGroup.getByLabel('Timer', { exact: true }).fill('15');
    await tidGroup.getByLabel('Minutter', { exact: true }).fill('0');

    await testAccessibility(page);
    await gåVidere(page);
    await expect(page.getByRole('heading', { name: 'Omsorgstilbud i søknadsperioden', exact: true })).toBeVisible();
});

test('omsorgstilbud støtter fast ukeplan på totalgrensen', async ({ page }) => {
    await gåTilOmsorgstilbud(page);
    await gåVidere(page);
    await expect(
        page
            .getByText('Du må svare ja eller nei på om barnet har vært fast og regelmessig i et omsorgstilbud.')
            .first(),
    ).toBeVisible();

    await page.getByRole('radio', { name: 'Ja, i hele eller deler av perioden', exact: true }).check();
    await page.getByRole('radio', { name: 'Hver uke var lik', exact: true }).check();
    await gåVidere(page);
    await expect(
        page.getByText('Du må fylle ut den tiden i omsorgstilbudet som er fast og regelmessig.').first(),
    ).toBeVisible();

    for (const weekday of ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']) {
        const day = page.getByTestId(`fasteDager__${weekday}`);
        await day.getByLabel('Timer', { exact: true }).fill('7');
        await day.getByLabel('Minutter', { exact: true }).fill('30');
    }
    await testAccessibility(page);
    await gåVidere(page);
    await expect(page.getByRole('heading', { name: 'Nattevåk og beredskap', exact: true })).toBeVisible();
});

test('nattevåk og beredskap krever beskrivelser ved ja og rydder dem ved nei', async ({ page }) => {
    await gåTilNattevåkOgBeredskap(page);
    await gåVidere(page);
    await expect(
        page.getByText('Du må svare ja eller nei på om barnets sykdom gjør at du må være våken om natten.').first(),
    ).toBeVisible();
    await expect(page.getByText('Du må svare ja eller nei på om du må være i beredskap.').first()).toBeVisible();

    const nattevåk = page.getByRole('radiogroup', {
        name: 'Gjør barnets sykdom at du må være våken om nettene, slik at du ikke kan kan gå på jobb?',
        exact: true,
    });
    const beredskap = page.getByRole('radiogroup', {
        name: 'Gjør barnets sykdom at du må være i beredskap, slik at du må være borte fra jobb?',
        exact: true,
    });

    await nattevåk.getByRole('radio', { name: 'Ja', exact: true }).check();
    await beredskap.getByRole('radio', { name: 'Ja', exact: true }).check();
    await gåVidere(page);
    await expect(page.getByText('Du må beskrive hva som gjør at du må være våken om natten.').first()).toBeVisible();
    await expect(
        page.getByText('Du må gi en beskrivelse av hva som gjør at du må være i beredskap.').first(),
    ).toBeVisible();

    const nattevåkBeskrivelse = page.getByLabel(
        'Nå trenger vi en beskrivelse av hvordan barnets sykdom gir et pleie- eller tilsynsbehov om nettene.',
    );
    const beredskapBeskrivelse = page.getByLabel(
        'Nå trenger vi en beskrivelse av hvordan barnets sykdom gjør at du må være i beredskap.',
    );
    await nattevåkBeskrivelse.fill('Barnet må ha tilsyn flere ganger om natten.');
    await beredskapBeskrivelse.fill('Jeg må være tilgjengelig på kort varsel.');
    await testAccessibility(page);
    await gåVidere(page);
    await expect(page.getByRole('heading', { name: 'Medlemskap', exact: true })).toBeVisible();

    await page.goBack();
    await expect(page.getByRole('heading', { name: 'Nattevåk og beredskap', exact: true })).toBeVisible();
    await expect(nattevåkBeskrivelse).toHaveValue('Barnet må ha tilsyn flere ganger om natten.');
    await expect(beredskapBeskrivelse).toHaveValue('Jeg må være tilgjengelig på kort varsel.');

    for (const [spørsmål, beskrivelse] of [
        [nattevåk, nattevåkBeskrivelse],
        [beredskap, beredskapBeskrivelse],
    ]) {
        await spørsmål.getByRole('radio', { name: 'Nei', exact: true }).check();
        await expect(beskrivelse).toHaveCount(0);
        await spørsmål.getByRole('radio', { name: 'Ja', exact: true }).check();
        await expect(beskrivelse).toHaveValue('');
        await spørsmål.getByRole('radio', { name: 'Nei', exact: true }).check();
    }

    await gåVidere(page);
    await expect(page.getByRole('heading', { name: 'Medlemskap', exact: true })).toBeVisible();
});

test('medlemskap krever svar og rydder skjulte utenlandsopphold', async ({ page }) => {
    await gåTilMedlemskap(page);
    await gåVidere(page);
    await expect(
        page
            .getByText(
                'Du må svare ja eller nei på om du har bodd i utlandet i hele eller deler av de siste 12 månedene.',
            )
            .first(),
    ).toBeVisible();
    await expect(
        page
            .getByText(
                'Du må svare ja eller nei på om du planlegger å bo i utlandet i hele eller deler av de neste 12 månedene.',
            )
            .first(),
    ).toBeVisible();

    const siste12Måneder = page.getByRole('radiogroup', {
        name: 'Har du bodd i utlandet i hele eller deler av de siste 12 månedene?',
        exact: true,
    });
    const neste12Måneder = page.getByRole('radiogroup', {
        name: 'Planlegger du å bo i utlandet i hele eller deler av de neste 12 månedene?',
        exact: true,
    });
    await siste12Måneder.getByRole('radio', { name: 'Ja', exact: true }).check();
    await neste12Måneder.getByRole('radio', { name: 'Nei', exact: true }).check();
    await gåVidere(page);
    await expect(
        page
            .getByRole('group', { name: 'Utenlandsopphold siste 12 måneder', exact: true })
            .getByText(
                'Du har oppgitt at du har vært i utlandet de siste 12 månedene. Du må registrere dette utenlandsoppholdet.',
            ),
    ).toBeVisible();
    await expect(page.getByRole('button', { name: 'Legg til nytt utenlandsopphold' })).toHaveCount(1);

    await siste12Måneder.getByRole('radio', { name: 'Nei', exact: true }).check();
    await expect(page.getByRole('button', { name: 'Legg til nytt utenlandsopphold' })).toHaveCount(0);
    await testAccessibility(page);
    await gåVidere(page);
    await expect(page.getByRole('heading', { name: 'Last opp legeerklæring', exact: true })).toBeVisible();
});

test('legeerklæring kan lastes opp og gjenopptas', async ({ page }) => {
    await gåTilLegeerklæring(page);
    await page.locator('input[type="file"]').setInputFiles({
        name: 'legeerklaering.pdf',
        mimeType: 'application/pdf',
        buffer: Buffer.from('%PDF-1.4\n%%EOF'),
    });
    await expect(page.getByText('legeerklaering.pdf', { exact: true })).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeEnabled();

    await gåVidere(page);
    await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
    await page.goBack();
    await expect(page.getByText('legeerklaering.pdf', { exact: true })).toBeVisible();
});
