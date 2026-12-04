import type { MedlemskapSøknadsdata } from '@app/types/MedlemskapSoknadsdata';
import { YesOrNo } from '@sif/rhf';
import { BostedUtland } from '@sif/soknad-forms';
import { dateToISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import { SøknadStepId } from '../../../types/SoknadStepId';
import { createFormValuesToSøknadsdata } from '../../../utils/formValuesToSøknadsdata';
import { medlemskapToSoknadDTO } from '../../../utils/medlemskapToSoknadDTO';
import { toMedlemskapFormValues, toMedlemskapSøknadsdata } from '../medlemskapStegUtils';

const bosted: BostedUtland = {
    id: 'sverige-1',
    periode: {
        from: dateToISODate('2026-01-10'),
        to: dateToISODate('2026-02-10'),
    },
    landkode: 'SWE',
    landnavn: 'Sverige',
};

const medlemskap: MedlemskapSøknadsdata = {
    harBoddIUtlandetSiste12Mnd: true,
    utenlandsoppholdSiste12Mnd: [bosted],
    skalBoIUtlandetNeste12Mnd: false,
    utenlandsoppholdNeste12Mnd: [],
};

describe('Medlemskap', () => {
    it('mapper skjema, søknadsdata og mellomlagringskonvertering likt', () => {
        const values = toMedlemskapFormValues(medlemskap);

        expect(toMedlemskapSøknadsdata(values)).toEqual(medlemskap);
        expect(
            createFormValuesToSøknadsdata([])(
                SøknadStepId.MEDLEMSKAP,
                values as unknown as Record<string, unknown>,
            ),
        ).toEqual(medlemskap);
    });

    it('rydder perioder når spørsmålet er besvart med nei', () => {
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

    it('mapper medlemskap til generert DTO-format', () => {
        expect(medlemskapToSoknadDTO(medlemskap)).toEqual({
            medlemskap: {
                harBoddIUtlandetSiste12Mnd: true,
                skalBoIUtlandetNeste12Mnd: false,
                utenlandsoppholdSiste12Mnd: [
                    {
                        fraOgMed: '2026-01-10',
                        tilOgMed: '2026-02-10',
                        landkode: 'SWE',
                        landnavn: 'Sverige',
                    },
                ],
                utenlandsoppholdNeste12Mnd: [],
            },
        });
    });
});
