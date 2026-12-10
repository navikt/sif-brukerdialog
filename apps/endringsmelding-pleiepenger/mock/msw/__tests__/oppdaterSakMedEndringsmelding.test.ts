import { K9Format, SøknadApiData } from '@app/types';
import { getSakFromK9Sak } from '@app/utils/getSakFromK9Sak';
import { getArbeidsgivereFromArbeidsgiverOrganisasjoner } from '@app/utils/initialDataUtils';
import { getFeriedagerMeta } from '@app/utils/lovbestemtFerieUtils';
import { parseK9Format } from '@app/utils/parseK9Format';
import { getApiDataFromSøknadsdata } from '@app/utils/søknadsdataToApiData/getApiDataFromSøknadsdata';
import { verifyK9Format } from '@app/utils/verifyk9Format';
import { durationToDecimalDuration, ISODateRangeToDateRange } from '@navikt/sif-common-utils';
import { vi } from 'vitest';

import brukertestSaker from '../../data/scenario/brukertest-2026/sak-mock';
import debugArbeidsgivere from '../../data/scenario/debug/arbeidsgiver-mock';
import debugSaker from '../../data/scenario/debug/sak-mock';
import { oppdaterSakMedEndringsmelding } from '../oppdaterSakMedEndringsmelding';

vi.mock('@sif/env', () => ({
    getRequiredEnv: () => '',
    getMaybeEnv: () => '',
    getCommonEnv: () => ({}),
    getSifInnsynBrowserEnv: () => ({}),
    getK9SakInnsynEnv: () => ({}),
}));

const sak = brukertestSaker[0] as unknown as K9Format;

const lagEndringsmelding = (ytelse: Partial<SøknadApiData['ytelse']>): SøknadApiData =>
    ({ ytelse: { barn: { norskIdentitetsnummer: sak.barn.identitetsnummer }, ...ytelse } }) as SøknadApiData;

describe('oppdaterSakMedEndringsmelding', () => {
    it('splitter eksisterende arbeidstidsperiode rundt endret uke', () => {
        const endringsmelding = lagEndringsmelding({
            arbeidstid: {
                arbeidstakerList: [
                    {
                        organisasjonsnummer: '947064649',
                        organisasjonsnavn: 'Arbeidsgiver',
                        _erUkjentArbeidsforhold: false,
                        arbeidstidInfo: {
                            perioder: {
                                '2026-10-05/2026-10-09': {
                                    jobberNormaltTimerPerDag: 'PT8H00M',
                                    faktiskArbeidTimerPerDag: 'PT2H0M',
                                    _opprinneligNormaltPerDag: 'PT8H00M',
                                },
                            },
                        },
                    },
                ],
            },
        });

        const resultat = oppdaterSakMedEndringsmelding(sak, endringsmelding);

        expect(resultat.søknad.ytelse.arbeidstid.arbeidstakerList[0].arbeidstidInfo.perioder).toEqual({
            '2026-09-07/2026-10-02': { jobberNormaltTimerPerDag: 'PT8H00M', faktiskArbeidTimerPerDag: 'PT4H0M' },
            '2026-10-05/2026-10-09': { jobberNormaltTimerPerDag: 'PT8H00M', faktiskArbeidTimerPerDag: 'PT2H0M' },
            '2026-10-12/2027-01-29': { jobberNormaltTimerPerDag: 'PT8H00M', faktiskArbeidTimerPerDag: 'PT4H0M' },
        });
    });

    it('legger til ny ferie og fjerner ferie som er tatt bort', () => {
        const endringsmelding = lagEndringsmelding({
            lovbestemtFerie: {
                perioder: {
                    '2026-12-28/2026-12-31': { skalHaFerie: false },
                    '2026-10-12/2026-10-14': { skalHaFerie: true },
                },
            },
        });

        const resultat = oppdaterSakMedEndringsmelding(sak, endringsmelding);

        expect(resultat.søknad.ytelse.lovbestemtFerie.perioder).toEqual({
            '2026-10-12/2026-10-14': { skalHaFerie: true },
        });
    });

    it('bevarer 25 timer etter innsending og gjenåpning av en uke med ferie', () => {
        const debugSak = debugSaker[0];
        if (!verifyK9Format(debugSak)) {
            throw new Error('Debug-saken er ikke gyldig K9Format');
        }
        const arbeidsgivere = getArbeidsgivereFromArbeidsgiverOrganisasjoner(
            debugArbeidsgivere.organisasjoner.map((arbeidsgiver) => ({
                ...arbeidsgiver,
                ansattTom: arbeidsgiver.ansattTom ?? undefined,
            })),
        );
        const endringsperiode = ISODateRangeToDateRange('2026-09-01/2026-09-30');
        const åpneSak = (k9Sak: K9Format) => getSakFromK9Sak(parseK9Format(k9Sak), arbeidsgivere, endringsperiode);
        const åpenSak = åpneSak(debugSak);
        const arbeidsgiver = arbeidsgivere[0];
        const ukeKey = '2026-09-28/2026-09-30';
        const getUke = (sak: ReturnType<typeof åpneSak>) =>
            sak.arbeidsaktiviteter.arbeidstakerAktiviteter
                .find(({ key }) => key === arbeidsgiver.key)!
                .perioderMedArbeidstid.flatMap(({ arbeidsuker }) => Object.values(arbeidsuker))
                .find(({ isoDateRange }) => isoDateRange === ukeKey)!;
        const feriedager = åpenSak.lovbestemtFerie.feriedager;
        expect(durationToDecimalDuration(getUke(åpenSak).faktisk!.uke)).toBe(12);

        const endringsmelding = getApiDataFromSøknadsdata(
            debugSak.søknad.søker.norskIdentitetsnummer,
            {
                id: 'debug-regresjon',
                arbeidstid: {
                    arbeidsaktivitet: {
                        [arbeidsgiver.key]: {
                            endringer: { [ukeKey]: { timer: 25 } },
                        },
                    },
                },
                lovbestemtFerie: { feriedager, feriedagerMeta: getFeriedagerMeta(feriedager) },
            },
            åpenSak,
            { arbeidstid: true, lovbestemtFerie: false, tilsynsordning: false },
            arbeidsgivere,
            'nb',
            endringsperiode,
        )!;
        const { arbeidstakerList } = endringsmelding.ytelse.arbeidstid!;
        const { perioder } = arbeidstakerList[0].arbeidstidInfo;

        expect(arbeidstakerList.map((a) => a.organisasjonsnummer)).toEqual([arbeidsgiver.organisasjonsnummer]);
        expect(Object.keys(perioder).sort()).toEqual(['2026-09-28/2026-09-28', '2026-09-29/2026-09-30']);
        expect(perioder).toMatchObject({
            '2026-09-28/2026-09-28': { faktiskArbeidTimerPerDag: 'PT0H0M', jobberNormaltTimerPerDag: 'PT6H0M' },
            '2026-09-29/2026-09-30': { faktiskArbeidTimerPerDag: 'PT12H30M', jobberNormaltTimerPerDag: 'PT6H0M' },
        });

        const oppdatertSak = oppdaterSakMedEndringsmelding(debugSak, endringsmelding);
        const gjenåpnetSak = åpneSak(oppdatertSak);
        expect(gjenåpnetSak.lovbestemtFerie).toEqual(åpenSak.lovbestemtFerie);
        expect(durationToDecimalDuration(getUke(gjenåpnetSak).faktisk!.uke)).toBe(25);
    });
});
