import { describe, expect, it } from 'vitest';

import { ArbeidIPeriodeType } from '../../../types/Soknadsdata';
import { cleanupArbeidstidFormValues, toArbeidstidSøknadsdata } from '../arbeidstidStegUtils';
import { type ArbeidstidAktivitet, JobberIPeriodeSvar } from '../types';

const aktiviteter: ArbeidstidAktivitet[] = [
    {
        id: '123',
        type: 'ANSATT',
        navn: 'Eksempel AS',
        normalarbeidstid: 37.5,
        fieldPrefix: 'ansattArbeidstid.0',
    },
];
const datoer = ['2026-10-01', '2026-10-02'];

describe('arbeidstid mapping', () => {
    it('mapper redusert arbeidstid til daglige ISO-varigheter', () => {
        const result = toArbeidstidSøknadsdata(
            {
                ansattArbeidstid: [
                    {
                        id: '123',
                        navn: 'Eksempel AS',
                        jobberNormaltTimer: 37.5,
                        arbeidIPeriode: {
                            jobberIPerioden: JobberIPeriodeSvar.redusert,
                            enkeltdager: {
                                '2026-10-01': { hours: '2', minutes: '30' },
                                '2026-10-02': { hours: '1', minutes: '0' },
                            },
                        },
                    },
                ],
            },
            aktiviteter,
            datoer,
        );

        expect(result?.arbeidsgivere?.['123'].arbeidIPeriode).toEqual({
            type: ArbeidIPeriodeType.ARBEIDER_ULIKE_UKER_TIMER,
            arbeiderIPerioden: true,
            arbeiderRedusert: true,
            enkeltdager: {
                '2026-10-01': 'PT2H30M',
                '2026-10-02': 'PT1H0M',
            },
        });
    });

    it('fjerner skjult varighet og dager utenfor kursdatoene', () => {
        const result = cleanupArbeidstidFormValues(
            {
                ansattArbeidstid: [
                    {
                        id: '123',
                        navn: 'Eksempel AS',
                        jobberNormaltTimer: 37.5,
                        arbeidIPeriode: {
                            jobberIPerioden: JobberIPeriodeSvar.somVanlig,
                            enkeltdager: {
                                '2026-10-03': { hours: '4', minutes: '0' },
                            },
                        },
                    },
                ],
            },
            aktiviteter,
            datoer,
        );

        expect(result.ansattArbeidstid?.[0].arbeidIPeriode).toEqual({
            jobberIPerioden: JobberIPeriodeSvar.somVanlig,
        });
    });

    it('beholder svar på samme arbeidsgiver når en tidligere arbeidsgiver blir skjult', () => {
        const gammelA: ArbeidstidAktivitet = aktiviteter[0];
        const gammelB: ArbeidstidAktivitet = {
            id: '456',
            type: 'ANSATT',
            navn: 'Andre AS',
            normalarbeidstid: 20,
            fieldPrefix: 'ansattArbeidstid.1',
        };
        const result = cleanupArbeidstidFormValues(
            {
                context: { aktiviteter: [gammelA, gammelB], søknadsdatoer: datoer },
                ansattArbeidstid: [
                    {
                        id: '123',
                        navn: 'Eksempel AS',
                        jobberNormaltTimer: 37.5,
                        arbeidIPeriode: { jobberIPerioden: JobberIPeriodeSvar.heltFravær },
                    },
                    {
                        id: '456',
                        navn: 'Andre AS',
                        jobberNormaltTimer: 20,
                        arbeidIPeriode: { jobberIPerioden: JobberIPeriodeSvar.somVanlig },
                    },
                ],
            },
            [{ ...gammelB, fieldPrefix: 'ansattArbeidstid.0' }],
            datoer,
        );

        expect(result.ansattArbeidstid?.[0]).toMatchObject({
            id: '456',
            arbeidIPeriode: { jobberIPerioden: JobberIPeriodeSvar.somVanlig },
        });
    });
});
