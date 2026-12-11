import { SøknadStepId } from '@app/types/SoknadStepId';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { dateToISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import { validateSøknadDTO } from '../validateSoknadDTO';

const gyldigeData: Parameters<typeof validateSøknadDTO>[0] = {
    fraOgMed: dateToISODate('2026-12-01'),
    tilOgMed: dateToISODate('2026-12-10'),
    selvstendigNæringsdrivende: { harInntektSomSelvstendig: false },
};

const virksomhet: pleiepengerSyktBarnSoknad.VirksomhetWritable = {
    erNyoppstartet: false,
    fraOgMed: dateToISODate('2020-01-01'),
    harFlereAktiveVirksomheter: false,
    navnPåVirksomheten: 'Testvirksomhet',
    næringstype: 'ANNEN',
    registrertINorge: true,
    næringsinntekt: 10_000_001,
    varigEndring: { dato: dateToISODate('2026-01-01'), inntektEtterEndring: 10_000_001 },
};

const stepIds = (data: Parameters<typeof validateSøknadDTO>[0]) => validateSøknadDTO(data).map((error) => error.stepId);

describe('validateSøknadDTO', () => {
    it('godtar gyldig søknad', () => {
        expect(validateSøknadDTO(gyldigeData)).toEqual([]);
    });

    it('avviser periode med bare helgedager', () => {
        expect(
            stepIds({
                ...gyldigeData,
                fraOgMed: dateToISODate('2026-12-05'),
                tilOgMed: dateToISODate('2026-12-06'),
            }),
        ).toEqual([SøknadStepId.SOKNADSPERIODE]);
    });

    it('avviser omsorgstilbud med over 37,5 timer i uka', () => {
        const omsorgstilbud = { erLiktHverUke: true, ukedager: { mandag: 'PT30H', tirsdag: 'PT7H31M' } };
        expect(stepIds({ ...gyldigeData, omsorgstilbud })).toEqual([SøknadStepId.OMSORGSTILBUD]);
    });

    it('avviser beskrivelser av nattevåk og beredskap over 1000 tegn', () => {
        const nattevåk = { harNattevåk: true, tilleggsinformasjon: 'a'.repeat(1001) };
        const beredskap = { beredskap: true, tilleggsinformasjon: 'b'.repeat(1001) };
        expect(stepIds({ ...gyldigeData, nattevåk, beredskap })).toEqual([
            SøknadStepId.NATTEVÅK_OG_BEREDSKAP,
            SøknadStepId.NATTEVÅK_OG_BEREDSKAP,
        ]);
    });

    it('gir én feil per inntekt over 10 000 000, som i v1', () => {
        const selvstendigNæringsdrivende = { harInntektSomSelvstendig: true, virksomhet };
        expect(stepIds({ ...gyldigeData, selvstendigNæringsdrivende })).toEqual([
            SøknadStepId.ARBEIDSSITUASJON,
            SøknadStepId.ARBEIDSSITUASJON,
        ]);
    });
});
