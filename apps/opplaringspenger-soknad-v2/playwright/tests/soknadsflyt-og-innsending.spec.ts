import { expect, test } from '@playwright/test';

import {
    åpneSøknad,
    fyllDato,
    fyllUtArbeidssituasjonMedAktivtAnsattforhold,
    fyllUtDokumentasjon,
    fyllUtKurs,
    fyllUtMedlemskap,
    gåTilbakeOgFjernAnsattforhold,
    registrerArbeidstidOgGåTilMedlemskap,
    sendSøknad,
    startSøknad,
    svarOmBarnet,
} from '../utils/soknadsflyt';

test('nullstiller fødselsdatoen når brukeren fjerner avkryssingen for manglende fødselsnummer', async ({ page }) => {
    await åpneSøknad(page);
    await startSøknad(page);
    await page.getByRole('radio', { name: 'Søknaden gjelder et annet barn' }).check();
    const manglerFødselsnummer = page.getByRole('checkbox', { name: 'Barnet har ikke fødselsnummer/D-nummer' });
    await manglerFødselsnummer.check();
    const fødselsdato = page.getByRole('textbox', { name: 'Barnets fødselsdato' });
    await fyllDato(fødselsdato, '03.04.2015');
    await expect(fødselsdato).not.toHaveValue('');

    await manglerFødselsnummer.uncheck();
    await expect(fødselsdato).toHaveValue('');
});

test('sender ikke arbeidstid for et ansattforhold som er fjernet etter arbeidstidsteget', async ({ page }) => {
    await åpneSøknad(page);
    await startSøknad(page);
    await svarOmBarnet(page);
    await fyllUtKurs(page);
    await fyllUtArbeidssituasjonMedAktivtAnsattforhold(page);
    await registrerArbeidstidOgGåTilMedlemskap(page);
    await gåTilbakeOgFjernAnsattforhold(page);
    await fyllUtMedlemskap(page);
    await fyllUtDokumentasjon(page);

    const body = await sendSøknad(page);

    expect(body).toMatchObject({
        språk: 'nb',
        harForståttRettigheterOgPlikter: true,
        harBekreftetOpplysninger: true,
        barn: expect.objectContaining({ aktørId: expect.any(String) }),
        kurs: expect.objectContaining({
            enkeltdagEllerPeriode: 'PERIODE',
            reise: { reiserUtenforKursdager: false },
        }),
        ettersendingAvVedlegg: { isValid: true, skalEttersendeVedlegg: false },
        vedlegg: [],
    });
    expect(body).not.toHaveProperty('frilans');

    // Brukeren svarte «helt borte» på arbeidstid før ansattforholdet ble fjernet.
    // Avsluttede arbeidsforhold sendes med 0 timer fravær, som i v1, ikke med svaret fra arbeidstidsteget.
    expect(body.arbeidsgivere).toHaveLength(1);
    expect(body.arbeidsgivere[0]).toMatchObject({
        erAnsatt: false,
        arbeidsforhold: {
            arbeidIPeriode: {
                jobberIPerioden: 'HELT_FRAVÆR',
                enkeltdagerFravær: expect.arrayContaining([expect.objectContaining({ tid: 'PT0H0M' })]),
            },
        },
    });
    await expect(page.getByRole('heading', { name: /Vi har mottatt søknad/ })).toBeVisible();
});
