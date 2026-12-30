import { YesOrNo } from '@sif/rhf';
import type { BostedUtland } from '@sif/soknad-forms';
import type { ISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import { toMedlemskapFormValues, toMedlemskapSøknadsdata } from '../medlemskapStegUtils';

const bosted: BostedUtland = {
    id: 'sverige-1',
    periode: { from: '2026-01-10' as ISODate, to: '2026-02-10' as ISODate },
    landkode: 'SWE',
    landnavn: 'Sverige',
};

describe('Mapping av medlemskap', () => {
    it('beholder tidligere opphold når søkeren svarer nei på framtidige opphold', () => {
        const søknadsdata = {
            harBoddIUtlandetSiste12Mnd: true,
            utenlandsoppholdSiste12Mnd: [bosted],
            skalBoIUtlandetNeste12Mnd: false,
            utenlandsoppholdNeste12Mnd: [],
        };

        const formValues = toMedlemskapFormValues(søknadsdata);

        expect(formValues).toMatchObject({
            harBoddUtenforNorgeSiste12Mnd: YesOrNo.YES,
            skalBoUtenforNorgeNeste12Mnd: YesOrNo.NO,
        });
        expect(toMedlemskapSøknadsdata(formValues)).toEqual(søknadsdata);
    });

    it('fjerner utenlandsopphold som er skjult av et neisvar', () => {
        expect(
            toMedlemskapSøknadsdata({
                harBoddUtenforNorgeSiste12Mnd: YesOrNo.NO,
                utenlandsoppholdSiste12Mnd: [bosted],
                skalBoUtenforNorgeNeste12Mnd: YesOrNo.YES,
                utenlandsoppholdNeste12Mnd: [bosted],
            }),
        ).toEqual({
            harBoddIUtlandetSiste12Mnd: false,
            utenlandsoppholdSiste12Mnd: [],
            skalBoIUtlandetNeste12Mnd: true,
            utenlandsoppholdNeste12Mnd: [bosted],
        });
    });

    it('venter med søknadsdata til begge spørsmålene er besvart', () => {
        expect(toMedlemskapSøknadsdata({})).toBeUndefined();
        expect(
            toMedlemskapSøknadsdata({
                harBoddUtenforNorgeSiste12Mnd: YesOrNo.YES,
                skalBoUtenforNorgeNeste12Mnd: YesOrNo.UNANSWERED,
            }),
        ).toBeUndefined();
    });
});
