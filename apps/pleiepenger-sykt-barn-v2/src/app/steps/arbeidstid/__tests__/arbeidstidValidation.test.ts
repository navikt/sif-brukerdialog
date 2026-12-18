import { describe, expect, it } from 'vitest';

import { validateArbeidstidForUke, validateArbeidstidTimer } from '../arbeidstidValidation';

const normalt = { hours: '37', minutes: '30' };

describe('validering av arbeidstid i perioden', () => {
    it('tillater fra 0 timer og 0 minutter opp til normal arbeidstid', () => {
        const validate = validateArbeidstidTimer(normalt);
        expect(validate({ hours: '0', minutes: '0' })).toBeUndefined();
        expect(validate({ hours: '37', minutes: '30' })).toBeUndefined();
        expect(validate({ hours: '37', minutes: '31' })).toBe('durationIsTooLong');
        expect(validate(undefined)).toBe('timeHasNoValue');
    });

    it('tillater 0 timer og 0 minutter i en uke, men ikke mer enn ukens døgn', () => {
        expect(validateArbeidstidForUke(normalt, 5)({ hours: '0', minutes: '0' })).toBeUndefined();
        expect(validateArbeidstidForUke(normalt, 1)({ hours: '24', minutes: '1' })).toBe(
            'flereTimerEnnTilgjengeligIUke',
        );
    });
});
