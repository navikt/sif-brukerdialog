import {
    cleanupArbeidsaktivitetEndringer,
    getArbeidstidSøknadsdataFromFormValues,
    validateUkjentArbeidsaktivitetArbeidstid,
} from '@app/søknad/steps/arbeidstid/arbeidstidStepUtils';
import { FeriedagMap } from '@app/søknad/steps/lovbestemt-ferie/LovbestemtFerieStep';
import {
    ArbeiderIPeriodenSvar,
    ArbeidsaktivitetArbeidstaker,
    ArbeidsaktivitetType,
    ArbeidstidArbeidsaktivitetMap,
    Sak,
    Søknadsdata,
} from '@app/types';
import { ISODateRangeToDateRange } from '@navikt/sif-common-utils';
import { vi } from 'vitest';

import { arbeidsukerMockData } from '../../../../../mock/data/app/arbeidsukerMockData';
import { sakMock } from '../../../../storybook/data/sakMock';
import { getFeriedagerMapFromPerioder } from '../../ferieUtils';
import { getFeriedagerMeta } from '../../lovbestemtFerieUtils';
import { getApiDataFromSøknadsdata } from '../getApiDataFromSøknadsdata';

vi.mock('@sif/env', () => ({
    getRequiredEnv: () => '',
    getMaybeEnv: () => '',
    getCommonEnv: () => ({}),
    getSifInnsynBrowserEnv: () => ({}),
    getK9SakInnsynEnv: () => ({}),
}));

const uke = arbeidsukerMockData.getMockArbeidsuke(
    '2026-12-21/2026-12-27',
    { hours: '7', minutes: '30' },
    { hours: '1', minutes: '30' },
);
const arbeidsgiver = {
    key: 'a_123456789',
    organisasjonsnummer: '123456789',
    navn: 'Arbeidsgiver',
    ansettelsesperioder: [uke.periode],
};
const aktivitet: ArbeidsaktivitetArbeidstaker = {
    key: arbeidsgiver.key,
    type: ArbeidsaktivitetType.arbeidstaker,
    arbeidsgiver,
    navn: arbeidsgiver.navn,
    erUkjentArbeidsforhold: false,
    harPerioderEtterTillattEndringsperiode: false,
    harPerioderFørTillattEndringsperiode: false,
    ansettelsesperioderInnenforEndringsperiode: [uke.periode],
    perioderMedArbeidstid: [{ ...uke.periode, arbeidsuker: { [uke.isoDateRange]: uke } }],
};
const feriedager = getFeriedagerMapFromPerioder([ISODateRangeToDateRange('2026-12-21/2026-12-22')], true, true);
const sak: Sak = {
    ...sakMock,
    søknadsperioder: [uke.periode],
    samletSøknadsperiode: uke.periode,
    arbeidsgivereIkkeISak: [],
    arbeidsaktiviteter: { arbeidstakerAktiviteter: [aktivitet] },
    lovbestemtFerie: { feriedager },
    utledet: { aktiviteterSomKanEndres: [aktivitet] },
};
const endringer: ArbeidstidArbeidsaktivitetMap = {
    [aktivitet.key]: { endringer: { [uke.isoDateRange]: { timer: 7.5 } } },
};
const ferieSøknadsdata = (dager: FeriedagMap) => ({
    feriedager: dager,
    feriedagerMeta: getFeriedagerMeta(dager),
});
const søknadsdata: Søknadsdata = {
    id: 'test',
    arbeidstid: { arbeidsaktivitet: endringer },
    lovbestemtFerie: ferieSøknadsdata(feriedager),
};
const mapTilApi = (data = søknadsdata, sakForMapping = sak) =>
    getApiDataFromSøknadsdata(
        'test',
        data,
        sakForMapping,
        { arbeidstid: true, lovbestemtFerie: false, tilsynsordning: false },
        [arbeidsgiver],
        'nb',
        uke.periode,
    )!;

describe('arbeidstid i uker med ferie', () => {
    it('beholder fordelingen på fem dager når uken ikke har ferie', () => {
        const api = mapTilApi({ ...søknadsdata, lovbestemtFerie: ferieSøknadsdata({}) });
        const perioder = api.ytelse.arbeidstid?.arbeidstakerList[0].arbeidstidInfo.perioder;

        expect(Object.keys(perioder!)).toEqual(['2026-12-21/2026-12-25']);
        expect(perioder!['2026-12-21/2026-12-25']).toMatchObject({
            faktiskArbeidTimerPerDag: 'PT1H30M',
            jobberNormaltTimerPerDag: 'PT7H30M',
        });
    });

    it('fordeler uketimene på dagene uten ferie og beholder normalarbeidstiden per dag', () => {
        const api = mapTilApi();

        expect(api.ytelse.arbeidstid?.arbeidstakerList[0].arbeidstidInfo.perioder).toEqual({
            '2026-12-23/2026-12-25': {
                faktiskArbeidTimerPerDag: 'PT2H30M',
                jobberNormaltTimerPerDag: 'PT7H30M',
                _opprinneligNormaltPerDag: 'PT7H30M',
                _opprinneligFaktiskPerDag: 'PT1H30M',
            },
        });
        expect(api.ytelse.lovbestemtFerie).toEqual({ perioder: {} });
        expect(uke.antallDagerMedArbeidstid).toBe(5);
    });

    it('tar med dager der ferie fjernes i samme melding', () => {
        const fjernetFerie = getFeriedagerMapFromPerioder(
            [ISODateRangeToDateRange('2026-12-21/2026-12-22')],
            false,
            true,
        );
        const api = mapTilApi({ ...søknadsdata, lovbestemtFerie: ferieSøknadsdata(fjernetFerie) });
        const perioder = api.ytelse.arbeidstid?.arbeidstakerList[0].arbeidstidInfo.perioder;

        expect(Object.keys(perioder!)).toEqual(['2026-12-21/2026-12-25']);
        expect(perioder!['2026-12-21/2026-12-25'].faktiskArbeidTimerPerDag).toBe('PT1H30M');
        expect(api.ytelse.lovbestemtFerie?.perioder).toEqual({
            '2026-12-21/2026-12-22': { skalHaFerie: false },
        });
    });

    it('splitter arbeidstidsendringen rundt ferie som legges til midt i uken', () => {
        const nyFerie = getFeriedagerMapFromPerioder(
            ['2026-12-22/2026-12-22', '2026-12-24/2026-12-24'].map(ISODateRangeToDateRange),
            true,
            false,
        );
        const api = mapTilApi({ ...søknadsdata, lovbestemtFerie: ferieSøknadsdata(nyFerie) });
        const perioder = api.ytelse.arbeidstid?.arbeidstakerList[0].arbeidstidInfo.perioder;

        expect(Object.keys(perioder!)).toEqual([
            '2026-12-21/2026-12-21',
            '2026-12-23/2026-12-23',
            '2026-12-25/2026-12-25',
        ]);
        expect(Object.values(perioder!).map((p) => p.faktiskArbeidTimerPerDag)).toEqual([
            'PT2H30M',
            'PT2H30M',
            'PT2H30M',
        ]);
    });

    it.each([ArbeidsaktivitetType.frilanser, ArbeidsaktivitetType.selvstendigNæringsdrivende])(
        'fordeler også timer utenom ferie for %s',
        (type) => {
            const api = mapTilApi(
                { ...søknadsdata, arbeidstid: { arbeidsaktivitet: { [type]: endringer[aktivitet.key] } } },
                {
                    ...sak,
                    arbeidsaktiviteter: {
                        arbeidstakerAktiviteter: [],
                        [type]: { ...aktivitet, key: type, type },
                    },
                },
            );
            const info =
                type === ArbeidsaktivitetType.frilanser
                    ? api.ytelse.arbeidstid?.frilanserArbeidstidInfo
                    : api.ytelse.arbeidstid?.selvstendigNæringsdrivendeArbeidstidInfo;

            expect(info?.perioder['2026-12-23/2026-12-25'].faktiskArbeidTimerPerDag).toBe('PT2H30M');
        },
    );

    describe('ukjent arbeidsforhold', () => {
        const mapUkjent = (ferie: FeriedagMap, ukeendringer = endringer[aktivitet.key].endringer) =>
            mapTilApi(
                {
                    ...søknadsdata,
                    lovbestemtFerie: ferieSøknadsdata(ferie),
                    arbeidstid: getArbeidstidSøknadsdataFromFormValues({
                        arbeidsaktivitet: {
                            [aktivitet.key]: {
                                endringer: ukeendringer,
                                arbeiderIPerioden: ArbeiderIPeriodenSvar.redusert,
                            },
                        },
                    }),
                    ukjentArbeidsforhold: {
                        arbeidsforhold: [
                            {
                                arbeidsgiverKey: aktivitet.key,
                                erAnsatt: true,
                                normalarbeidstid: { timerPerUke: { hours: '37', minutes: '30' } },
                            },
                        ],
                    },
                },
                {
                    ...sak,
                    arbeidsaktiviteter: { arbeidstakerAktiviteter: [] },
                    arbeidsgivereIkkeISak: [arbeidsgiver],
                },
            ).ytelse.arbeidstid?.arbeidstakerList[0].arbeidstidInfo.perioder;

        it('fordeler timene på dagene uten ferie og sender normalarbeidstid og 0 timer på feriedagene', () => {
            expect(mapUkjent(feriedager)).toMatchObject({
                '2026-12-21/2026-12-22': { jobberNormaltTimerPerDag: 'PT7H30M', faktiskArbeidTimerPerDag: 'PT0H0M' },
                '2026-12-23/2026-12-25': { jobberNormaltTimerPerDag: 'PT7H30M', faktiskArbeidTimerPerDag: 'PT2H30M' },
            });
        });

        it('sender normalarbeidstid og 0 timer fra skjemasvar uten ukeendringer når hele arbeidsuken er ferie', () => {
            const perioder = mapUkjent(getFeriedagerMapFromPerioder([uke.periode], true, true), {});

            expect(perioder).toEqual({
                '2026-12-21/2026-12-25': expect.objectContaining({
                    jobberNormaltTimerPerDag: 'PT7H30M',
                    faktiskArbeidTimerPerDag: 'PT0H0M',
                }),
            });
        });
    });

    it('beholder en endring som bare er lik opprinnelig ukesum når feriedagene telles med', () => {
        expect(cleanupArbeidsaktivitetEndringer(endringer[aktivitet.key].endringer, aktivitet, feriedager)).toEqual(
            endringer[aktivitet.key].endringer,
        );
    });

    it('utelater arbeidstidsendringer og krav om timer når hele arbeidsuken er ferie', () => {
        const ferieHeleUken = getFeriedagerMapFromPerioder([uke.periode], true, true);
        const api = mapTilApi({ ...søknadsdata, lovbestemtFerie: ferieSøknadsdata(ferieHeleUken) });

        expect(api.ytelse.arbeidstid?.arbeidstakerList).toEqual([]);
        expect(
            validateUkjentArbeidsaktivitetArbeidstid(
                { ...aktivitet, erUkjentArbeidsforhold: true },
                {},
                ArbeiderIPeriodenSvar.redusert,
                ferieHeleUken,
            ),
        ).toBeUndefined();
    });
});
