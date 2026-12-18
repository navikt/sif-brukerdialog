import { toOmBarnaFormValues, toOmBarnaSøknadsdata } from '../omBarnaStegUtils';

describe('om barna mapping', () => {
    it('bevarer manuelt registrerte barn begge veier', () => {
        const søknadsdata = {
            andreBarn: [{ id: 'barn-1', navn: 'Gamma Foster', fnr: '09847696068' }],
        };

        expect(toOmBarnaFormValues(søknadsdata)).toEqual(søknadsdata);
        expect(toOmBarnaSøknadsdata(søknadsdata)).toEqual(søknadsdata);
    });

    it('starter med en tom liste uten lagrede barn', () => {
        expect(toOmBarnaFormValues(undefined)).toEqual({ andreBarn: [] });
    });
});
