import { YesOrNo } from '@sif/rhf';
import { dateToISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import {
    cleanupMedlemskapFormValues,
    getMedlemskapDateRanges,
    MedlemskapValidationError,
    validateMedlemskapUtenlandsopphold,
} from '../medlemskapUtils';

const bosted = (from: string, to: string) => ({
    id: `${from}-${to}`,
    periode: { from: dateToISODate(from), to: dateToISODate(to) },
    landkode: 'SWE',
    landnavn: 'Sverige',
});

describe('medlemskapUtils', () => {
    it('beregner siste og neste tolv måneder uten å dele dagens dato', () => {
        expect(getMedlemskapDateRanges(dateToISODate('2026-12-04'))).toEqual({
            siste12Måneder: { from: '2025-12-04', to: '2026-12-03' },
            neste12Måneder: { from: '2026-12-04', to: '2027-12-04' },
        });
    });

    it('avviser tom liste, overlapp og perioder utenfor tillatt tidsrom', () => {
        const tillattPeriode = {
            from: dateToISODate('2025-12-04'),
            to: dateToISODate('2026-12-03'),
        };

        expect(validateMedlemskapUtenlandsopphold([], tillattPeriode)).toBe(
            MedlemskapValidationError.utenlandsopphold_ikke_registrert,
        );
        expect(
            validateMedlemskapUtenlandsopphold(
                [bosted('2025-12-04', '2026-01-10'), bosted('2026-01-10', '2026-02-10')],
                tillattPeriode,
            ),
        ).toBe(MedlemskapValidationError.utenlandsopphold_overlapper);
        expect(validateMedlemskapUtenlandsopphold([bosted('2025-12-03', '2026-01-10')], tillattPeriode)).toBe(
            MedlemskapValidationError.utenlandsopphold_utenfor_periode,
        );
    });

    it('rydder skjulte utenlandsopphold', () => {
        expect(
            cleanupMedlemskapFormValues({
                harBoddUtenforNorgeSiste12Mnd: YesOrNo.NO,
                utenlandsoppholdSiste12Mnd: [bosted('2025-12-04', '2026-01-10')],
                skalBoUtenforNorgeNeste12Mnd: YesOrNo.NO,
                utenlandsoppholdNeste12Mnd: [bosted('2026-12-04', '2027-01-10')],
            }),
        ).toEqual({
            harBoddUtenforNorgeSiste12Mnd: YesOrNo.NO,
            utenlandsoppholdSiste12Mnd: [],
            skalBoUtenforNorgeNeste12Mnd: YesOrNo.NO,
            utenlandsoppholdNeste12Mnd: [],
        });
    });
});
