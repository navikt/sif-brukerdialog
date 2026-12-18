import { expect, test } from '@playwright/test';

import { setNow } from '../utils/setNow';
import { testAccessibility } from '../utils/testAccessibility';

test('går gjennom søknaden og sender hele payloaden', async ({ page }) => {
    await setNow(page, new Date('2026-05-01T12:00:00Z'));
    await page.goto('/');
    await page.getByRole('checkbox').check();
    await page.locator('button[type="submit"]').click();

    await expect(page.getByRole('heading', { name: 'Barn', exact: true })).toBeVisible();
    await page.getByRole('radio').first().check();
    await page.locator('button[type="submit"]').click();

    await expect(page.getByRole('heading', { name: 'Perioden med pleiepenger', exact: true })).toBeVisible();
    await page.getByLabel('Fra og med', { exact: true }).fill('01.06.2026');
    await page.getByLabel('Til og med', { exact: true }).fill('10.06.2026');
    await page
        .getByRole('radiogroup', { name: 'Skal du reise til utlandet i perioden du søker for?', exact: true })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();
    await page
        .getByRole('radiogroup', { name: 'Skal du ha ferie i perioden du søker for?', exact: true })
        .getByRole('radio', { name: 'Nei', exact: true })
        .check();
    await page.locator('button[type="submit"]').click();

    await expect(page.getByRole('heading', { name: 'Arbeidssituasjonen din', exact: true })).toBeVisible();
    await page
        .getByRole('radiogroup', {
            name: 'Stemmer det at du er ansatt hos SNILL TORPEDO i perioden du søker for?',
            exact: true,
        })
        .getByRole('radio', { name: 'Ja', exact: true })
        .check();

    const tidGroup = page.getByRole('group', { name: 'Hvor mange timer jobber du normalt per uke hos SNILL TORPEDO?' });
    await tidGroup.getByLabel('Timer', { exact: true }).fill('37');
    await tidGroup.getByLabel('Minutter', { exact: true }).fill('30');

    for (const question of [
        'Mottar du omsorgsstønad fra kommunen?',
        'Mottar du fosterhjemsgodtgjørelse fra kommunen?',
        'Jobber du som frilanser eller mottar du honorar?',
        'Er du selvstendig næringsdrivende i perioden du søker for?',
        'Har du jobbet som arbeidstaker eller frilanser i et annet EØS-land i løpet av de 3 siste månedene før perioden du søker om?',
        'Har du jobbet som selvstendig næringsdrivende i et annet EØS-land i løpet av de 3 siste årene før perioden du søker om?',
    ]) {
        await page
            .getByRole('radiogroup', { name: question, exact: true })
            .getByRole('radio', { name: 'Nei', exact: true })
            .check();
    }
    await page.locator('button[type="submit"]').click();

    await expect(page.getByRole('heading', { name: 'Jobb i søknadsperioden', exact: true })).toBeVisible();
    await page
        .getByRole('radiogroup', {
            name: 'Hvilken situasjon gjelder for deg hos SNILL TORPEDO i søknadsperioden?',
            exact: true,
        })
        .getByRole('radio', { name: 'Jeg jobber ikke', exact: true })
        .check();
    await page.locator('button[type="submit"]').click();

    await expect(page.getByRole('heading', { name: 'Omsorgstilbud i søknadsperioden', exact: true })).toBeVisible();
    await page.getByRole('radio', { name: 'Ja, i hele eller deler av perioden', exact: true }).check();
    await page.getByRole('radio', { name: /varier/ }).check();
    await page.locator('button[type="submit"]').click();
    await expect(
        page.getByText('Du har ikke oppgitt noe tid for hvor mye barnet er i et omsorgstilbud i perioden.').first(),
    ).toBeVisible();
    await expect(page.getByTestId('calendar-grid-date-2026-06-11')).toHaveAttribute('aria-hidden', 'true');
    await page.getByTestId('calendar-grid-date-2026-06-01').click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('radio', { name: 'Ja', exact: true }).check();
    await dialog.getByLabel('Timer', { exact: true }).fill('2');
    await dialog.getByLabel('Minutter', { exact: true }).fill('30');
    await dialog.getByRole('checkbox', { name: 'Gjenta denne tiden for flere dager' }).check();
    await dialog.getByRole('radio', { name: 'Alle dager i uke 23', exact: true }).check();
    await dialog.getByRole('button', { name: 'Lagre', exact: true }).click();
    await expect(page.getByText('5 dager med omsorgstilbud registrert.')).toBeVisible();
    await page.locator('button[type="submit"]').click();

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
    await page.locator('button[type="submit"]').click();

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
    await page.locator('button[type="submit"]').click();
    await expect(page.getByRole('heading', { name: 'Last opp legeerklæring', exact: true })).toBeVisible();
    await testAccessibility(page);
    await page.locator('button[type="submit"]').click();

    await expect(page.getByRole('heading', { name: 'Oppsummering', exact: true })).toBeVisible();
    await testAccessibility(page);
    await expect(page.locator('button[type="submit"]')).toBeEnabled();
    await page.locator('button[type="submit"]').click();
    await expect(page.getByRole('link', { name: 'Du må bekrefte opplysningene.', exact: true })).toBeVisible();
    await page
        .getByRole('checkbox', {
            name: 'Jeg bekrefter at opplysningene jeg har gitt er riktige, og at jeg ikke har holdt tilbake opplysninger som har betydning for min rett til pleiepenger.',
            exact: true,
        })
        .check();

    const requestPromise = page.waitForRequest(
        (request) => request.method() === 'POST' && request.url().endsWith('/pleiepenger-sykt-barn/innsending'),
    );
    await page.locator('button[type="submit"]').click();
    const request = await requestPromise;

    expect(request.postDataJSON()).toStrictEqual({
        søkerNorskIdent: '02068599258',
        apiDataVersjon: 'v2',
        språk: 'nb',
        harForståttRettigheterOgPlikter: true,
        barn: {
            aktørId: '2811762539343',
            fødselsdato: '2019-06-08',
            navn: 'Alfa Testesen',
        },
        fødselsattestVedleggUrls: [],
        fraOgMed: '2026-06-01',
        tilOgMed: '2026-06-10',
        utenlandsoppholdIPerioden: {
            skalOppholdeSegIUtlandetIPerioden: false,
            opphold: [],
        },
        ferieuttakIPerioden: {
            skalTaUtFerieIPerioden: false,
            ferieuttak: [],
        },
        arbeidsgivere: [
            {
                navn: 'SNILL TORPEDO',
                organisasjonsnummer: '123456789',
                erAnsatt: true,
                sluttetFørSøknadsperiode: false,
                arbeidsforhold: {
                    normalarbeidstid: { timerPerUkeISnitt: 'PT37H30M' },
                    arbeidIPeriode: { type: 'ARBEIDER_IKKE' },
                },
            },
        ],
        frilans: {
            harInntektSomFrilanser: false,
        },
        selvstendigNæringsdrivende: {
            harInntektSomSelvstendig: false,
        },
        omsorgsstønad: {
            type: 'MOTTAR_IKKE',
            mottarOmsorgsstønad: false,
        },
        fosterhjemgodtgjørelse: {
            type: 'MOTTAR_IKKE',
            mottarFosterhjemsgodtgjørelse: false,
        },
        opptjeningIUtlandet: [],
        utenlandskNæring: [],
        omsorgstilbud: {
            erLiktHverUke: false,
            svarFremtid: 'JA',
            enkeltdager: [
                { dato: '2026-06-01', tid: 'PT2H30M' },
                { dato: '2026-06-02', tid: 'PT2H30M' },
                { dato: '2026-06-03', tid: 'PT2H30M' },
                { dato: '2026-06-04', tid: 'PT2H30M' },
                { dato: '2026-06-05', tid: 'PT2H30M' },
            ],
        },
        nattevåk: {
            harNattevåk: false,
        },
        beredskap: {
            beredskap: false,
        },
        medlemskap: {
            harBoddIUtlandetSiste12Mnd: false,
            skalBoIUtlandetNeste12Mnd: false,
            utenlandsoppholdSiste12Mnd: [],
            utenlandsoppholdNeste12Mnd: [],
        },
        vedlegg: [],
        dataBruktTilUtledningAnnetData: JSON.stringify({ arbeidsforholdAvsluttetFørSøknadsperiode: [] }),
        harBekreftetOpplysninger: true,
    });
    await expect(
        page.getByRole('heading', { name: 'Vi har mottatt søknaden din om pleiepenger for sykt barn', exact: true }),
    ).toBeVisible();
    await testAccessibility(page);
});

test('gjenopptar på neste steg etter reload', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('checkbox').check();
    await page.locator('button[type="submit"]').click();
    await expect(page.getByRole('heading', { name: 'Barn', exact: true })).toBeVisible();
    await page.getByRole('radio').first().check();

    const saved = page.waitForResponse(
        (response) =>
            response.url().endsWith('/mellomlagring/PLEIEPENGER_SYKT_BARN') &&
            response.request().method() === 'PUT' &&
            response.ok(),
    );
    await page.locator('button[type="submit"]').click();
    await saved;
    await expect(page.getByRole('heading', { name: 'Perioden med pleiepenger', exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Perioden med pleiepenger', exact: true })).toBeVisible();
});
