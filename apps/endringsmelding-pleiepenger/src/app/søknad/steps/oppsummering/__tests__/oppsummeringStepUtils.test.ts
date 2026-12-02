import { vi } from 'vitest';

import { oppsummeringStepUtils } from '../oppsummeringStepUtils';

vi.mock('@sif/env', () => ({
    getRequiredEnv: () => '',
    getMaybeEnv: () => '',
    getCommonEnv: () => ({}),
    getSifInnsynBrowserEnv: () => ({}),
    getK9SakInnsynEnv: () => ({}),
}));

describe('getArbeidstidUkerItems', () => {
    it('slår sammen perioder i samme uke til én rad', () => {
        const [uke, ...andreUker] = oppsummeringStepUtils.getArbeidstidUkerItems({
            '2026-01-05/2026-01-07': {
                jobberNormaltTimerPerDag: 'PT8H0M0S',
                faktiskArbeidTimerPerDag: 'PT7H27M36S',
                _opprinneligNormaltPerDag: 'PT8H0M0S',
                _opprinneligFaktiskPerDag: 'PT4H0M0S',
            },
            '2026-01-08/2026-01-09': {
                jobberNormaltTimerPerDag: 'PT4H0M0S',
                faktiskArbeidTimerPerDag: 'PT7H27M36S',
                _opprinneligNormaltPerDag: 'PT4H0M0S',
            },
        });

        expect(andreUker).toHaveLength(0);
        expect(uke.isoDateRange).toEqual('2026-01-05/2026-01-09');
        expect(uke.antallDagerMedArbeidstid).toEqual(5);
        expect(uke.opprinnelig.normalt).toEqual({ hours: '32', minutes: '0' });
        expect(uke.opprinnelig.faktisk).toEqual({ hours: '12', minutes: '0' });
        expect(uke.endret?.faktisk).toEqual({ hours: '37', minutes: '18' });
    });
});
