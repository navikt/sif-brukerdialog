import { expect, test } from '@playwright/test';

import { forventSteg, gåTilArbeidstid, gåVidere, velgSvar } from '../utils/soknadsflyt';

const situasjonSpørsmål = 'Hvilken situasjon gjelder for deg hos SNILL TORPEDO i søknadsperioden?';
const likeMyeSpørsmål = 'Jobber du like mye hver uke hos SNILL TORPEDO i perioden?';
const ukeFeil = 'Du må oppgi hvor mange timer og minutter du jobber i uke 23 hos SNILL TORPEDO.';
const snittFeil = 'Du må oppgi hvor mange timer og minutter du jobber hos SNILL TORPEDO.';

test('fjerner feil på skjulte arbeidstidsspørsmål når søkeren endrer svar', async ({ page }) => {
    await gåTilArbeidstid(page);

    await velgSvar(page, situasjonSpørsmål, 'Jeg kombinerer delvis jobb med pleiepenger');
    await velgSvar(page, likeMyeSpørsmål, 'Nei, det varierer');
    await gåVidere(page);
    await expect(page.getByText(ukeFeil).first()).toBeVisible();

    await velgSvar(page, likeMyeSpørsmål, 'Ja');
    await expect(page.getByText(ukeFeil)).toHaveCount(0);

    await gåVidere(page);
    await expect(page.getByText(snittFeil).first()).toBeVisible();

    await velgSvar(page, likeMyeSpørsmål, 'Nei, det varierer');
    await expect(page.getByText(snittFeil)).toHaveCount(0);

    await velgSvar(page, situasjonSpørsmål, 'Jeg jobber ikke');
    await gåVidere(page);
    await forventSteg(page, 'Omsorgstilbud i søknadsperioden');
});
