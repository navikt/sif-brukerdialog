import { test } from '@playwright/test';

import {
    åpneSøknad,
    fyllUtArbeidssituasjonMedAktivtAnsattforhold,
    fyllUtDokumentasjon,
    fyllUtKurs,
    fyllUtMedlemskap,
    registrerArbeidstidOgGåTilMedlemskap,
    startSøknad,
    svarOmBarnet,
} from '../utils/soknadsflyt';
import { testAccessibility } from '../utils/testAccessibility';

test('stegene i søknaden har ingen UU-feil', async ({ page }) => {
    await åpneSøknad(page);
    await startSøknad(page);
    await testAccessibility(page);

    await svarOmBarnet(page);
    await testAccessibility(page);

    await fyllUtKurs(page);
    await testAccessibility(page);

    await fyllUtArbeidssituasjonMedAktivtAnsattforhold(page);
    await testAccessibility(page);

    await registrerArbeidstidOgGåTilMedlemskap(page);
    await testAccessibility(page);

    await fyllUtMedlemskap(page);
    await testAccessibility(page);

    await fyllUtDokumentasjon(page);
    await testAccessibility(page);
});
