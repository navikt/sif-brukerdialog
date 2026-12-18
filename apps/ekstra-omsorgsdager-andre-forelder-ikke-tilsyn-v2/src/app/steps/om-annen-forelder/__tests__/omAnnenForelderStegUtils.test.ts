import {
    annenForelderNavnValidator,
    toOmAnnenForelderFormValues,
    toOmAnnenForelderSøknadsdata,
} from '../omAnnenForelderStegUtils';

describe('om annen forelder mapping', () => {
    it('bevarer navn og fødselsnummer begge veier', () => {
        const søknadsdata = { søknadId: 'søknad-id', navn: 'Ola Nordmann', fnr: '12345678901' };

        expect(toOmAnnenForelderFormValues(søknadsdata)).toEqual(søknadsdata);
        expect(toOmAnnenForelderSøknadsdata(søknadsdata)).toEqual(søknadsdata);
    });

    it('gir ubesvart steg en søknads-ID som skjema-verdi', () => {
        expect(toOmAnnenForelderFormValues(undefined)).toEqual({ søknadId: expect.any(String) });
    });

    it('validerer navnelengde fra 2 til 50 tegn', () => {
        expect(annenForelderNavnValidator('A')).toBe('stringIsTooShort');
        expect(annenForelderNavnValidator('AB')).toBeUndefined();
        expect(annenForelderNavnValidator('A'.repeat(51))).toBe('stringIsTooLong');
    });
});
