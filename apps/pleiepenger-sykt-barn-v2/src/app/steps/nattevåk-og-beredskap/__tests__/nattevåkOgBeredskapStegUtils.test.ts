import { YesOrNo } from '@sif/rhf';
import { describe, expect, it } from 'vitest';

import {
    cleanupNattevåkOgBeredskapFormValues,
    toNattevåkOgBeredskapFormValues,
    toNattevåkOgBeredskapSøknadsdata,
} from '../nattevåkOgBeredskapStegUtils';

describe('nattevåkOgBeredskapStegUtils', () => {
    it('rydder beskrivelser når svaret er nei', () => {
        expect(
            cleanupNattevåkOgBeredskapFormValues({
                harNattevåk: YesOrNo.NO,
                harNattevåk_ekstrainfo: 'Gammel beskrivelse',
                harBeredskap: YesOrNo.NO,
                harBeredskap_ekstrainfo: 'Gammel beskrivelse',
            }),
        ).toEqual({
            harNattevåk: YesOrNo.NO,
            harNattevåk_ekstrainfo: undefined,
            harBeredskap: YesOrNo.NO,
            harBeredskap_ekstrainfo: undefined,
        });
    });

    it('mapper nattevåk og beredskap til søknadsdata', () => {
        const søknadsdata = toNattevåkOgBeredskapSøknadsdata({
            harNattevåk: YesOrNo.YES,
            harNattevåk_ekstrainfo: 'Beskrivelse av nattevåk',
            harBeredskap: YesOrNo.NO,
            harBeredskap_ekstrainfo: 'Skal ikke lagres',
        });

        expect(søknadsdata).toEqual({
            nattevåk: {
                harNattevåk: true,
                tilleggsinformasjon: 'Beskrivelse av nattevåk',
            },
            beredskap: {
                beredskap: false,
                tilleggsinformasjon: undefined,
            },
        });
        expect(toNattevåkOgBeredskapFormValues(søknadsdata)).toEqual({
            harNattevåk: YesOrNo.YES,
            harNattevåk_ekstrainfo: 'Beskrivelse av nattevåk',
            harBeredskap: YesOrNo.NO,
            harBeredskap_ekstrainfo: undefined,
        });
    });

    it('venter med søknadsdata til begge spørsmålene er besvart', () => {
        expect(
            toNattevåkOgBeredskapSøknadsdata({
                harNattevåk: YesOrNo.YES,
                harNattevåk_ekstrainfo: 'Beskrivelse',
            }),
        ).toBeUndefined();
        expect(
            toNattevåkOgBeredskapSøknadsdata({
                harNattevåk: YesOrNo.UNANSWERED,
                harBeredskap: YesOrNo.NO,
            }),
        ).toBeUndefined();
    });
});
