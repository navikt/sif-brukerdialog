import { expect, test } from '@playwright/test';

import {
    åpneSøknad,
    forventSteg,
    fyllUtArbeidssituasjonMedAktivtAnsattforhold,
    fyllUtKurs,
    fyllUtMedlemskap,
    gåTilNesteSteg,
    registrerArbeidstidOgGåTilMedlemskap,
    sendSøknad,
    startSøknad,
    svarOmBarnet,
    velgJa,
} from '../utils/soknadsflyt';
import { testAccessibility } from '../utils/testAccessibility';

test('sender opplastet legeerklæring og vedlegg som skal ettersendes', async ({ page }) => {
    await åpneSøknad(page);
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

    await velgJa(page, 'Skal du ettersende vedlegg?');
    const kategorier = page.getByRole('group', { name: 'Hvilke vedlegg skal du ettersende?' });
    await kategorier.getByRole('checkbox', { name: 'Annet' }).check();
    await kategorier.getByRole('checkbox', { name: 'Signert legeerklæring' }).check();
    await kategorier.getByRole('checkbox', { name: 'Informasjon om kurs' }).check();
    await testAccessibility(page);

    await gåTilNesteSteg(page);
    await forventSteg(page, 'Oppsummering');
    await expect(page.getByText('legeerklaering.pdf')).toBeVisible();

    const body = await sendSøknad(page);

    expect(body.vedlegg).toHaveLength(1);
    expect(body.ettersendingAvVedlegg).toMatchObject({
        skalEttersendeVedlegg: true,
        vedleggSomSkalEttersendes: ['LEGEERKLÆRING', 'KURSINFORMASJON', 'ANNET'],
    });
});
