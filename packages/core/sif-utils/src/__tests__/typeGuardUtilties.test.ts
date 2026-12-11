import { createISODate, createISODuration, isISODuration } from '../typeGuardUtilities';

describe('createISODate', () => {
    it.each(['2026-12-02', '2024-02-29'])('returnerer den gyldige kalenderdatoen %s uendret', (dato) => {
        expect(createISODate(dato)).toBe(dato);
    });

    it('kaster feil for et ugyldig format', () => {
        expect(() => createISODate('02.12.2026')).toThrow('Invalid ISO date');
    });

    it.each(['2026-02-29', '2026-13-01'])('avviser den ugyldige kalenderdatoen %s', (dato) => {
        expect(() => createISODate(dato)).toThrow('Invalid ISO date');
    });
});

describe('createISODuration', () => {
    it('returnerer en gyldig ISO-varighet', () => {
        expect(createISODuration('PT7H30M')).toBe('PT7H30M');
    });

    it('kaster feil for en ugyldig varighet', () => {
        expect(() => createISODuration('7 timer')).toThrow('Invalid ISO duration');
    });
});

describe('isISODuration', () => {
    it('godtar PT0S', () => {
        expect(isISODuration('PT0S')).toBeTruthy();
    });
    it('godtar PT30H', () => {
        expect(isISODuration('PT30H')).toBeTruthy();
    });
    it('godtar PT30H0M', () => {
        expect(isISODuration('PT30H0M')).toBeTruthy();
    });
    it('godtar PT30H0M2S', () => {
        expect(isISODuration('PT30H0M2S')).toBeTruthy();
    });
    it('godtar PT30H0M2.1S', () => {
        expect(isISODuration('PT30H0M2.1S')).toBeTruthy();
    });
    it('Feiler ved undefined', () => {
        expect(isISODuration(undefined)).toBeFalsy();
    });
    it('Feiler ved ugyldig ISOFORMAT string', () => {
        expect(isISODuration('PT')).toBeFalsy();
    });
    it('Feiler ved ugyldig ISOFORMAT 2 string', () => {
        expect(isISODuration('PL0H2S')).toBeFalsy();
    });
});
