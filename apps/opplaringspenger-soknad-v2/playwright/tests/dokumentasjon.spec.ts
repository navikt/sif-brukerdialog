import { expect, test } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';
import { setScenario } from '../utils/scenario';
import {
    fyllUtArbeidssituasjonMedAktivtAnsattforhold,
    fyllUtKurs,
    fyllUtMedlemskap,
    registrerArbeidstidOgGåTilMedlemskap,
    startSøknad,
    svarOmBarnet,
} from '../utils/soknadsflyt';
import { testAccessibility } from '../utils/testAccessibility';

test('sender opplastet legeerklæring og vedlegg som skal ettersendes', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-03-15T12:00:00+01:00'));
    await setScenario(page, ScenarioType.default);
    await page.goto('/');
    await startSøknad(page);
    await svarOmBarnet(page);
    await fyllUtKurs(page);
    await fyllUtArbeidssituasjonMedAktivtAnsattforhold(page);
    await registrerArbeidstidOgGåTilMedlemskap(page);
    await fyllUtMedlemskap(page);

    await page.locator('input[type="file"]').setInputFiles({
        name: 'legeerklaering.pdf',
        mimeType: 'application/pdf',
        buffer: Buffer.from('%PDF-1.4\n%%EOF'),
    });
    await expect(page.getByText('legeerklaering.pdf', { exact: true })).toBeVisible();

    await page
        .getByRole('radiogroup', { name: 'Skal du ettersende vedlegg?' })
        .getByRole('radio', { name: 'Ja' })
        .check();
    const kategorier = page.getByRole('group', { name: 'Hvilke vedlegg skal du ettersende?' });
    await kategorier.getByRole('checkbox', { name: 'Annet' }).check();
    await kategorier.getByRole('checkbox', { name: 'Signert legeerklæring' }).check();
    await kategorier.getByRole('checkbox', { name: 'Informasjon om kurs' }).check();
    await testAccessibility(page);

    await page.getByRole('button', { name: 'Neste steg' }).click();
    await expect(page.getByRole('heading', { name: 'Oppsummering', level: 1 })).toBeVisible();
    await expect(page.getByText('legeerklaering.pdf')).toBeVisible();

    await page.getByRole('checkbox').check();
    const requestPromise = page.waitForRequest(
        (request) => request.method() === 'POST' && request.url().includes('/opplaringspenger/innsending'),
    );
    await page.getByRole('button', { name: 'Send søknad' }).click();
    const body = (await requestPromise).postDataJSON();

    expect(body.vedlegg).toHaveLength(1);
    expect(body.ettersendingAvVedlegg).toMatchObject({
        skalEttersendeVedlegg: true,
        vedleggSomSkalEttersendes: ['LEGEERKLÆRING', 'KURSINFORMASJON', 'ANNET'],
    });
});
