import { Arbeidsaktiviteter, ArbeidsaktivitetType, Arbeidsuke } from '@app/types';
import { ISODateRangeToDateRange } from '@navikt/sif-common-utils';

import { getArbeidstidApiDataFromSøknadsdata } from '../getArbeidstidApiDataFromSøknadsdata';

vi.mock('@app/utils', () => ({
    beregnEndretArbeidstidForUke: vi.fn(),
}));

const periode = ISODateRangeToDateRange('2026-01-05/2026-01-09');

const arbeidsuke: Arbeidsuke = {
    isoDateRange: '2026-01-05/2026-01-11',
    periode,
    antallDagerMedArbeidstid: 5,
    arbeidstidEnkeltdager: {
        '2026-01-05': {
            normalt: { hours: '7', minutes: '30' },
            faktisk: { hours: '3', minutes: '0' },
        },
        '2026-01-06': {
            normalt: { hours: '7', minutes: '45', seconds: '30' },
            faktisk: { hours: '3', minutes: '0' },
        },
        '2026-01-07': {
            normalt: { hours: '7', minutes: '45', seconds: '30' },
            faktisk: { hours: '3', minutes: '0' },
        },
        '2026-01-08': {
            normalt: { hours: '7', minutes: '45', seconds: '30' },
            faktisk: { hours: '3', minutes: '0' },
        },
        '2026-01-09': {
            normalt: { hours: '7', minutes: '45', seconds: '30' },
            faktisk: { hours: '3', minutes: '0' },
        },
    },
    normalt: {
        dag: { hours: '7', minutes: '42' },
        uke: { hours: '38', minutes: '32' },
    },
    faktisk: {
        dag: { hours: '3', minutes: '0', seconds: '8' },
        uke: { hours: '15', minutes: '0', seconds: '40' },
    },
};

const arbeidsaktiviteter = {
    arbeidstakerAktiviteter: [
        {
            key: 'arbeidstaker',
            type: ArbeidsaktivitetType.arbeidstaker,
            arbeidsgiver: {
                organisasjonsnummer: '123456789',
                navn: 'Arbeidsgiver',
            },
            perioderMedArbeidstid: [
                {
                    ...periode,
                    arbeidsuker: { [arbeidsuke.isoDateRange]: arbeidsuke },
                },
            ],
        },
    ],
} as Arbeidsaktiviteter;

const getArbeidstidApiData = (timer: number) =>
    getArbeidstidApiDataFromSøknadsdata(
        periode,
        [periode],
        { arbeidstaker: { endringer: { [arbeidsuke.isoDateRange]: { timer } } } },
        arbeidsaktiviteter,
        [],
    );

describe('getArbeidstidApiDataFromSøknadsdata', () => {
    it('sender sekunder og beholder normalarbeidstid per periode', () => {
        const result = getArbeidstidApiData(37.3);

        expect(result.arbeidstakerList[0].arbeidstidInfo.perioder).toEqual({
            '2026-01-05/2026-01-05': {
                jobberNormaltTimerPerDag: 'PT7H30M0S',
                faktiskArbeidTimerPerDag: 'PT7H27M36S',
                _opprinneligNormaltPerDag: 'PT7H30M0S',
                _opprinneligFaktiskPerDag: 'PT3H0M0S',
            },
            '2026-01-06/2026-01-09': {
                jobberNormaltTimerPerDag: 'PT7H45M30S',
                faktiskArbeidTimerPerDag: 'PT7H27M36S',
                _opprinneligNormaltPerDag: 'PT7H45M30S',
                _opprinneligFaktiskPerDag: 'PT3H0M0S',
            },
        });
    });

    it('sender ikke arbeidsforhold der endringen er under ett minutt', () => {
        expect(getArbeidstidApiData(15).arbeidstakerList).toEqual([]);
    });
});
