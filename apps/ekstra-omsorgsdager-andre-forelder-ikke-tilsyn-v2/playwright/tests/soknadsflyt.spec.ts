import { expect, test } from '@playwright/test';

import { ScenarioType } from '../../mock/scenarios/types';
import {
    annenForelder,
    bekreftOgSend,
    fyllUtAnnenForelder,
    fyllUtSituasjonMedKjentSluttdato,
    fyllUtSituasjonMedUkjentSluttdato,
    gåTilOppsummering,
    leggTilAnnetBarn,
    startSøknad,
} from '../utils/soknadsflyt';

test('sender søknad for registrert barn og kjent sluttdato', async ({ page }) => {
    await startSøknad(page);
    await fyllUtAnnenForelder(page);
    await fyllUtSituasjonMedKjentSluttdato(page);
    await gåTilOppsummering(page);

    const body = await bekreftOgSend(page);
    expect(body).toEqual(
        expect.objectContaining({
            søkerNorskIdent: '02068599258',
            språk: 'nb',
            harForståttRettigheterOgPlikter: true,
            annenForelder: {
                navn: annenForelder.navn,
                fnr: annenForelder.fnr,
                situasjon: 'SYKDOM',
                situasjonBeskrivelse: 'Langvarig sykdom',
                periodeFraOgMed: '2026-01-01',
                periodeTilOgMed: '2026-12-31',
            },
            barn: [{ aktørId: '2811762539343', navn: 'Alfa Testesen' }],
        }),
    );
});

test('sender søknad med manuelt barn og ukjent sluttdato', async ({ page }) => {
    await startSøknad(page, ScenarioType.ingenRegistrerteBarn);
    await fyllUtAnnenForelder(page);
    await fyllUtSituasjonMedUkjentSluttdato(page);
    await leggTilAnnetBarn(page);
    await gåTilOppsummering(page);

    const body = await bekreftOgSend(page);
    expect(body.annenForelder).toEqual({
        navn: annenForelder.navn,
        fnr: annenForelder.fnr,
        situasjon: 'INNLAGT_I_HELSEINSTITUSJON',
        periodeFraOgMed: '2026-01-01',
        periodeOver6Måneder: false,
    });
    expect(body.barn).toEqual([{ navn: 'Gamma Foster', norskIdentifikator: '18897699792' }]);
});
