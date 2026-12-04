import { ArbeidstidPeriodeApiDataMap } from '@app/types';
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

    it('avviser arbeidstidsinformasjon uten perioder', () => {
        expect(
            oppsummeringStepUtils.erArbeidstidEndringerGyldig({
                arbeidstakerList: [],
                frilanserArbeidstidInfo: { perioder: {} },
            }),
        ).toBe(false);
    });
});
