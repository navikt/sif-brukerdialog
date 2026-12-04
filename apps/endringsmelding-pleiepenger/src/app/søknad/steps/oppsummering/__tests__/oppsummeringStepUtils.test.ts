import { ArbeiderIPeriodenSvar, ArbeidstidApiData, ArbeidstidPeriodeApiDataMap } from '@app/types';
import { getFeriedagerMapFromPerioder } from '@app/utils/ferieUtils';
import { ISODateRangeToDateRange } from '@navikt/sif-common-utils';
import { vi } from 'vitest';

import { oppsummeringStepUtils } from '../oppsummeringStepUtils';

vi.mock('@sif/env', () => ({
    getRequiredEnv: () => '',
    getMaybeEnv: () => '',
    getCommonEnv: () => ({}),
    getSifInnsynBrowserEnv: () => ({}),
    getK9SakInnsynEnv: () => ({}),
}));

describe('validering av arbeidstid i oppsummeringen', () => {
    const ferie = {
        jobberNormaltTimerPerDag: 'PT7H30M',
        faktiskArbeidTimerPerDag: 'PT0H0M',
        _opprinneligNormaltPerDag: 'PT7H30M',
    };

    it.each([
        { timer: 'PT30H', gyldig: false },
        { timer: 'PT24H', gyldig: true },
    ])('vurderer $timer på arbeidsdagen selv om feriedagene har 0 timer', ({ timer, gyldig }) => {
        const perioder: ArbeidstidPeriodeApiDataMap = {
            '2026-12-21/2026-12-24': ferie,
            '2026-12-25/2026-12-25': { ...ferie, faktiskArbeidTimerPerDag: timer },
        };
        const arbeidstid = {
            arbeidstakerList: [
                {
                    organisasjonsnummer: '123456789',
                    organisasjonsnavn: 'Arbeidsgiver',
                    _erUkjentArbeidsforhold: true,
                    arbeidstidInfo: { perioder },
                },
            ],
        };

        expect(oppsummeringStepUtils.erArbeidstidEndringerGyldig(arbeidstid)).toBe(gyldig);
    });

    describe('nye arbeidsforhold med bare ferie', () => {
        const periode = '2026-12-21/2026-12-25';
        const arbeidsforhold = {
            organisasjonsnummer: '123456789',
            organisasjonsnavn: 'Ny arbeidsgiver',
            _erUkjentArbeidsforhold: true,
            _arbeiderIPerioden: ArbeiderIPeriodenSvar.heltFravær,
            arbeidstidInfo: {
                perioder: {
                    [periode]: {
                        jobberNormaltTimerPerDag: 'PT7H30M',
                        faktiskArbeidTimerPerDag: 'PT0H0M',
                        _opprinneligNormaltPerDag: 'PT7H30M',
                    },
                },
            },
        };
        const arbeidstid: ArbeidstidApiData = { arbeidstakerList: [arbeidsforhold] };

        it.each([true, false])('finner arbeidsforhold med bare ferie når liggerISak er %s', (liggerISak) => {
            const feriedager = getFeriedagerMapFromPerioder([ISODateRangeToDateRange(periode)], true, liggerISak);

            expect(oppsummeringStepUtils.getNyeArbeidsforholdMedBareFerie(arbeidstid, feriedager)).toEqual([
                arbeidsforhold,
            ]);
        });

        it('tar bare med nye arbeidsforhold, selv om et eksisterende arbeidsforhold også har bare ferie', () => {
            const feriedager = getFeriedagerMapFromPerioder([ISODateRangeToDateRange(periode)], true, true);

            expect(
                oppsummeringStepUtils.getNyeArbeidsforholdMedBareFerie(
                    {
                        arbeidstakerList: [
                            { ...arbeidsforhold, organisasjonsnummer: '987654321', _erUkjentArbeidsforhold: false },
                            arbeidsforhold,
                        ],
                    },
                    feriedager,
                ),
            ).toEqual([arbeidsforhold]);
        });

        it('tillater fullt fravær når minst én arbeidsdag ikke er ferie eller ferien er fjernet', () => {
            const feriedager = getFeriedagerMapFromPerioder([ISODateRangeToDateRange(periode)], true, true);
            const utenFerieFredag = { ...feriedager };
            delete utenFerieFredag['2026-12-25'];
            const fjernetFerieFredag = {
                ...feriedager,
                '2026-12-25': { ...feriedager['2026-12-25'], skalHaFerie: false },
            };

            for (const feriedagMap of [undefined, utenFerieFredag, fjernetFerieFredag]) {
                expect(oppsummeringStepUtils.getNyeArbeidsforholdMedBareFerie(arbeidstid, feriedagMap)).toEqual([]);
            }
        });

        it('klassifiserer ikke manglende arbeidstid eller tomme perioder som bare ferie', () => {
            expect(oppsummeringStepUtils.getNyeArbeidsforholdMedBareFerie()).toEqual([]);
            expect(
                oppsummeringStepUtils.getNyeArbeidsforholdMedBareFerie({
                    arbeidstakerList: [{ ...arbeidsforhold, arbeidstidInfo: { perioder: {} } }],
                }),
            ).toEqual([]);
        });
    });

    it('avviser arbeidstidsinformasjon uten perioder', () => {
        expect(
            oppsummeringStepUtils.erArbeidstidEndringerGyldig({
                arbeidstakerList: [],
                frilanserArbeidstidInfo: { perioder: {} },
            }),
        ).toBe(false);
    });
});
