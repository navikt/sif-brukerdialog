import { expect, test } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';
import { setScenario } from '../utils/scenario';
import {
    fjernAktivtArbeidsforholdOgHoppOverArbeidstid,
    fyllUtArbeidssituasjonMedAktivtAnsattforhold,
    fyllUtDokumentasjon,
    fyllUtKurs,
    fyllUtMedlemskap,
    registrerArbeidstidOgGåTilMedlemskap,
    startSøknad,
    svarOmBarnet,
} from '../utils/soknadsflyt';
import { testAccessibility } from '../utils/testAccessibility';

test('sender hele request-bodyen uten skjult arbeidstid', async ({ page }) => {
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
    await fyllUtMedlemskap(page);
    await testAccessibility(page);
    await fyllUtDokumentasjon(page);
    await testAccessibility(page);

    await page.getByRole('checkbox').check();
    const requestPromise = page.waitForRequest(
        (request) =>
            request.method() === 'POST' && request.url().includes('/opplaringspenger/innsending'),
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
            harBoddIUtlandetSiste12Mnd: false,
            skalBoIUtlandetNeste12Mnd: false,
            utenlandsoppholdSiste12Mnd: [],
            utenlandsoppholdNeste12Mnd: [],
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
            enkeltdagerFravær: expect.arrayContaining([
                expect.objectContaining({ tid: 'PT0H0M' }),
            ]),
        },
    });
    expect(body).not.toHaveProperty('frilans');
    await expect(page.getByRole('heading', { name: /Vi har mottatt søknad/ })).toBeVisible();
});
