import { validateOmsorgstilbudFasteDager } from '../omsorgstilbudPeriodeUtils';

describe('validateOmsorgstilbudFasteDager', () => {
    it('validerer samlet tid i den faste ukeplanen', () => {
        expect(validateOmsorgstilbudFasteDager(undefined)).toBe('ingenTidRegistrert');
        expect(
            validateOmsorgstilbudFasteDager({
                monday: { hours: '7', minutes: '30' },
                tuesday: { hours: '7', minutes: '30' },
                wednesday: { hours: '7', minutes: '30' },
                thursday: { hours: '7', minutes: '30' },
                friday: { hours: '7', minutes: '30' },
            }),
        ).toBeUndefined();
        expect(
            validateOmsorgstilbudFasteDager({
                monday: { hours: '7', minutes: '30' },
                tuesday: { hours: '7', minutes: '30' },
                wednesday: { hours: '7', minutes: '30' },
                thursday: { hours: '7', minutes: '30' },
                friday: { hours: '7', minutes: '31' },
            }),
        ).toBe('forMangeTimerTotalt');
    });
});
