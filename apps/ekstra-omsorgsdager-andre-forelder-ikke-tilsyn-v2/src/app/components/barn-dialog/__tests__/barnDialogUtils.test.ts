import { barnNavnValidator, toAnnetBarn, toBarnFormValues } from '../barnDialogUtils';

describe('barnedialog mapping og validering', () => {
    it('bevarer barnets id ved redigering', () => {
        const barn = toAnnetBarn({ navn: 'Gamma Foster', fnr: '18897699792' }, 'barn-id');
        expect(barn).toEqual({ id: 'barn-id', navn: 'Gamma Foster', fnr: '18897699792' });
        expect(toBarnFormValues(barn)).toEqual({ navn: 'Gamma Foster', fnr: '18897699792' });
    });

    it('validerer navnelengde fra 2 til 50 tegn', () => {
        expect(barnNavnValidator('A')).toBe('stringIsTooShort');
        expect(barnNavnValidator('AB')).toBeUndefined();
        expect(barnNavnValidator('A'.repeat(51))).toBe('stringIsTooLong');
    });
});
