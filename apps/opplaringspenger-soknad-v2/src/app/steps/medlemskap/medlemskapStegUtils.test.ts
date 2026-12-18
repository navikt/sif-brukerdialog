import { YesOrNo } from '@sif/rhf';
import { BostedUtland } from '@sif/soknad-forms';
import type { ISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import { toMedlemskapFormValues, toMedlemskapSøknadsdata } from './medlemskapStegUtils';

const bosted: BostedUtland = {
    id: 'sverige-1',
    periode: { from: '2026-01-10' as ISODate, to: '2026-02-10' as ISODate },
    landkode: 'SWE',
    landnavn: 'Sverige',
};

describe('Mapping av medlemskap', () => {
    it('mapper begge spørsmål og opphold begge veier', () => {
        const søknadsdata = {
            type: 'harBoddSkalBo' as const,
            harBoddUtenforNorgeSiste12Mnd: true as const,
            utenlandsoppholdSiste12Mnd: [
                {
                    fraOgMed: '2026-01-10',
                    tilOgMed: '2026-02-10',
                    landkode: 'SWE',
                    landnavn: 'Sverige',
                },
            ],
            skalBoUtenforNorgeNeste12Mnd: true as const,
            utenlandsoppholdNeste12Mnd: [
                {
                    fraOgMed: '2026-03-10',
                    tilOgMed: '2026-04-10',
                    landkode: 'DNK',
                    landnavn: 'Danmark',
                },
            ],
        };

        const formValues = toMedlemskapFormValues(søknadsdata);

        expect(formValues).toMatchObject({
            harBoddUtenforNorgeSiste12Mnd: YesOrNo.YES,
            skalBoUtenforNorgeNeste12Mnd: YesOrNo.YES,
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
            type: 'skalBo',
            harBoddUtenforNorgeSiste12Mnd: false,
            skalBoUtenforNorgeNeste12Mnd: true,
            utenlandsoppholdNeste12Mnd: [
                {
                    fraOgMed: '2026-01-10',
                    tilOgMed: '2026-02-10',
                    landkode: 'SWE',
                    landnavn: 'Sverige',
                },
            ],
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
