import { getFeriedagerMapFromPerioder } from '@app/utils/ferieUtils';
import { getArbeidsukeFromEnkeltdagerIUken } from '@app/utils/getSakFromK9Sak';
import { ISODateRangeToDateRange } from '@navikt/sif-common-utils';
import { vi } from 'vitest';

import { ArbeiderIPeriodenSvar, Arbeidsaktivitet, ArbeidsaktivitetType } from '../../../../types';
import { cleanupArbeidsaktivitetEndringer, getArbeidstidSøknadsdataFromFormValues } from '../arbeidstidStepUtils';

vi.mock('@sif/env', () => {
    return {
        getRequiredEnv: () => '',
        getMaybeEnv: () => '',
        getCommonEnv: () => ({}),
        getSifInnsynBrowserEnv: () => ({}),
        getK9SakInnsynEnv: () => ({}),
    };
});

describe('arbeidstidStepUtils', () => {
    describe('getArbeidstidSøknadsdataFromFormValues', () => {
        const isoDateRange = '2020-01-01/2020-02-01';
        it('oppretter ikke endringer dersom formValues.endringer er tomt objekt - en aktivitet', () => {
            const result = getArbeidstidSøknadsdataFromFormValues({ arbeidsaktivitet: { abc: { endringer: {} } } });
            expect(result.arbeidsaktivitet).toEqual({});
        });
        it('oppretter ikke endringer dersom formValues.endringer er tomt objekt - to aktivitet', () => {
            const result = getArbeidstidSøknadsdataFromFormValues({
                arbeidsaktivitet: { abc: { endringer: {} }, org2: { endringer: {} } },
            });
            expect(result.arbeidsaktivitet).toEqual({});
        });
        it('oppretter endringer for aktiviteter med endring, fjerner andre', () => {
            const result = getArbeidstidSøknadsdataFromFormValues({
                arbeidsaktivitet: {
                    org1: { endringer: {} },
                    org2: { endringer: { [isoDateRange]: { timer: 20 } } },
                },
            });
            expect(result.arbeidsaktivitet.org1).toBeUndefined();
            const endringer = result.arbeidsaktivitet.org2.endringer;
            expect(endringer).toBeDefined();
            expect(Object.keys(endringer).length).toBe(1);
            expect(endringer[isoDateRange]).toBeDefined();
        });
        describe('miks av kjente og ukjente aktiviteter', () => {
            const result = getArbeidstidSøknadsdataFromFormValues({
                arbeidsaktivitet: {
                    org1: {
                        endringer: {},
                        arbeiderIPerioden: undefined,
                    },
                    org2: {
                        endringer: { [isoDateRange]: { timer: 20 } },
                    },
                    org3_vanlig: {
                        endringer: { [isoDateRange]: { timer: 20 } },
                        arbeiderIPerioden: ArbeiderIPeriodenSvar.somVanlig,
                    },
                    org4_redusert: {
                        endringer: { [isoDateRange]: { timer: 20 } },
                        arbeiderIPerioden: ArbeiderIPeriodenSvar.redusert,
                    },
                    org5_heltFravær: {
                        endringer: { [isoDateRange]: { timer: 20 } },
                        arbeiderIPerioden: ArbeiderIPeriodenSvar.heltFravær,
                    },
                },
            });
            it('tar ikke med kjent aktivitet med ingen endring', () => {
                expect(result.arbeidsaktivitet.org1).toBeUndefined();
            });
            it('tar med kjent aktivitet som har endring', () => {
                const arbg = result.arbeidsaktivitet.org2;
                expect(arbg).toBeDefined();
                expect(arbg.endringer).toBeDefined();
                expect(Object.keys(arbg.endringer).length).toBe(1);
                expect(arbg.endringer[isoDateRange]).toBeDefined();
                expect(arbg.arbeiderIPerioden).toBeUndefined();
            });
            it('tar med ukjent aktivitet hvor en jobber som vanlig', () => {
                const arbg = result.arbeidsaktivitet.org3_vanlig;
                expect(arbg).toBeDefined();
                expect(arbg.endringer).toEqual({});
                expect(arbg.arbeiderIPerioden).toEqual(ArbeiderIPeriodenSvar.somVanlig);
            });
            it('tar med ukjent aktivitet hvor en har helt fravær', () => {
                const arbg = result.arbeidsaktivitet.org5_heltFravær;
                expect(arbg).toBeDefined();
                expect(arbg.endringer).toEqual({});
                expect(arbg.arbeiderIPerioden).toEqual(ArbeiderIPeriodenSvar.heltFravær);
            });
            it('tar med ukjent aktivitet hvor en kombinerer pleiepenger og arbeid', () => {
                const arbg = result.arbeidsaktivitet.org4_redusert;
                expect(arbg).toBeDefined();
                expect(arbg.endringer).toBeDefined();
                expect(Object.keys(arbg.endringer).length).toBe(1);
                expect(arbg.endringer[isoDateRange]).toBeDefined();
                expect(arbg.arbeiderIPerioden).toEqual(ArbeiderIPeriodenSvar.redusert);
            });
        });
    });

    describe('cleanupArbeidsaktivitetEndringer', () => {
        const ukeKey = '2026-12-21/2026-12-23';
        const getArbeidsaktivitet = (faktiskTimer: [string, string, string]): Arbeidsaktivitet => {
            const periode = ISODateRangeToDateRange(ukeKey);
            const dag = (hours: string) => ({
                normalt: { hours: '7', minutes: '30' },
                faktisk: { hours, minutes: '0' },
            });
            const uke = getArbeidsukeFromEnkeltdagerIUken(periode, {
                '2026-12-21': dag(faktiskTimer[0]),
                '2026-12-22': dag(faktiskTimer[1]),
                '2026-12-23': dag(faktiskTimer[2]),
            });
            return {
                perioderMedArbeidstid: [{ ...periode, arbeidsuker: { [uke.isoDateRange]: uke } }],
            } as Arbeidsaktivitet;
        };

        it('fjerner endring med lik ukesum selv om arbeidstiden er fordelt ulikt på dagene', () => {
            const endringer = { [ukeKey]: { timer: 3 } };
            expect(cleanupArbeidsaktivitetEndringer(endringer, getArbeidsaktivitet(['3', '0', '0']))).toEqual({});
        });

        it('beholder endring med ulik ukesum', () => {
            const endringer = { [ukeKey]: { timer: 4 } };
            expect(cleanupArbeidsaktivitetEndringer(endringer, getArbeidsaktivitet(['1', '1', '1']))).toEqual(
                endringer,
            );
        });

        it('beholder endringen når den må nullstille faktisk arbeidstid på en feriedag', () => {
            const endringer = { [ukeKey]: { timer: 10 } };
            const feriedager = getFeriedagerMapFromPerioder(
                [ISODateRangeToDateRange('2026-12-21/2026-12-21')],
                true,
                true,
            );

            expect(
                cleanupArbeidsaktivitetEndringer(endringer, getArbeidsaktivitet(['2', '5', '5']), feriedager),
            ).toEqual(endringer);
        });

        it('fjerner endringen når feriedagen allerede har 0 timer', () => {
            const endringer = { [ukeKey]: { timer: 10 } };
            const feriedager = getFeriedagerMapFromPerioder(
                [ISODateRangeToDateRange('2026-12-21/2026-12-21')],
                true,
                true,
            );

            expect(
                cleanupArbeidsaktivitetEndringer(endringer, getArbeidsaktivitet(['0', '5', '5']), feriedager),
            ).toEqual({});
        });

        it('beholder alle endringer for nytt arbeidsforhold, også 0 timer', () => {
            const endringer = { [ukeKey]: { timer: 0 } };
            const nyttArbeidsforhold = {
                ...getArbeidsaktivitet(['0', '0', '0']),
                type: ArbeidsaktivitetType.arbeidstaker,
                erUkjentArbeidsforhold: true,
            } as Arbeidsaktivitet;
            expect(cleanupArbeidsaktivitetEndringer(endringer, nyttArbeidsforhold)).toEqual(endringer);
        });
    });
});
