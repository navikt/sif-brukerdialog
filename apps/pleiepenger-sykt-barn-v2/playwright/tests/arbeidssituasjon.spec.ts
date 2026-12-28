import { expect, test } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';
import { gåTilArbeidssituasjon, gåVidere, velgJa, velgNei, velgSvar } from '../utils/soknadsflyt';

const erAnsattSpørsmål = 'Stemmer det at du er ansatt hos SNILL TORPEDO i perioden du søker for?';
const ikkeAnsattInfo =
    'Når du ikke er ansatt her lenger, må du be denne arbeidsgiveren om å sende en ny A-melding med sluttdato. Dette gjør de enten via eget lønns- og personalsystem, eller via Altinn.';

test('spør tidligere ansatte om normal arbeidstid og viser info om sluttdato', async ({ page }) => {
    await gåTilArbeidssituasjon(page);

    await velgNei(page, erAnsattSpørsmål);
    await expect(page.getByText(ikkeAnsattInfo)).toBeVisible();
    await expect(
        page.getByRole('group', { name: 'Hvor mange timer jobbet du normalt per uke hos SNILL TORPEDO?' }),
    ).toBeVisible();

    await gåVidere(page);
    await expect(
        page
            .getByText(
                'Du må oppgi hvor mange timer og minutter du jobbet per uke hos SNILL TORPEDO i perioden når du ikke har fravær på grunn av pleiepenger.',
            )
            .first(),
    ).toBeVisible();

    await velgJa(page, erAnsattSpørsmål);
    await expect(page.getByText(ikkeAnsattInfo)).toHaveCount(0);
    await expect(
        page.getByRole('group', { name: 'Hvor mange timer jobber du normalt per uke hos SNILL TORPEDO?' }),
    ).toBeVisible();
});

test('viser registrering av virksomhet først når antall virksomheter er besvart', async ({ page }) => {
    await gåTilArbeidssituasjon(page);

    await velgJa(page, 'Er du selvstendig næringsdrivende i perioden du søker for?');
    await expect(page.getByRole('button', { name: 'Registrer virksomhet', exact: true })).toHaveCount(0);

    await velgNei(page, 'Har du flere enn én næringsvirksomhet som er aktiv?');
    await expect(page.getByRole('button', { name: 'Registrer virksomhet', exact: true })).toBeVisible();

    await velgJa(page, 'Har du flere enn én næringsvirksomhet som er aktiv?');
    await expect(
        page.getByText(
            'Når du har flere aktive næringsvirksomheter skal du kun legge inn den virksomheten som er eldst av dem.',
        ),
    ).toBeVisible();
});

test('spør om frilansdetaljer for honorarmottakere bare når de mister honorar', async ({ page }) => {
    await gåTilArbeidssituasjon(page);

    await velgJa(page, 'Jobber du som frilanser eller mottar du honorar?');
    await velgSvar(page, 'Hva er din situasjon?', 'Jeg mottar honorar');
    await expect(
        page.getByRole('radiogroup', { name: 'Mister du honorar fordi du må pleie barnet?', exact: true }),
    ).toBeVisible();
    await expect(page.getByRole('radiogroup', { name: /^Startet du som frilanser før/ })).toHaveCount(0);

    await velgNei(page, 'Mister du honorar fordi du må pleie barnet?');
    await expect(page.getByRole('radiogroup', { name: /^Startet du som frilanser før/ })).toHaveCount(0);
    await expect(page.getByRole('group', { name: /per uke som frilanser/ })).toHaveCount(0);

    await velgJa(page, 'Mister du honorar fordi du må pleie barnet?');
    await expect(page.getByRole('radiogroup', { name: /^Startet du som frilanser før/ })).toBeVisible();
    await expect(page.getByRole('group', { name: /per uke som frilanser/ })).toBeVisible();
});

test('skiller feil ved henting av arbeidsgivere fra ingen registrerte arbeidsgivere', async ({ page }) => {
    await gåTilArbeidssituasjon(page, ScenarioType.arbeidsgivereFeiler);

    await expect(page.getByRole('heading', { name: 'Hent arbeidsforhold feilet', exact: true })).toBeVisible();
    await expect(
        page.getByText(
            'Gjelder søknaden din for en periode som er mer enn 3 måneder tilbake i tid? Da bør du fortsette å fylle ut søknaden og sende inn nå, selv om du ikke ser arbeidsforholdene dine.',
        ),
    ).toBeVisible();
    await expect(
        page.getByText('Vi har ikke funnet noen arbeidsgivere registrert på deg i AA-registeret.'),
    ).toHaveCount(0);
});
