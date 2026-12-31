import {
    type BostedUtland,
    type MedlemskapSøknadsdata,
    medlemskapToDto,
    toMedlemskapFormValues,
    toMedlemskapSøknadsdata,
} from '@sif/soknad-forms';
import { dateToISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import { SøknadStepId } from '../../../types/SoknadStepId';
import { createFormValuesToSøknadsdata } from '../../../utils/formValuesToSøknadsdata';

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
            createFormValuesToSøknadsdata([])(SøknadStepId.MEDLEMSKAP, values as unknown as Record<string, unknown>),
        ).toEqual(medlemskap);
    });

    it('mapper medlemskap til generert DTO-format', () => {
        expect(medlemskapToDto(medlemskap)).toEqual({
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
        });
    });
});
