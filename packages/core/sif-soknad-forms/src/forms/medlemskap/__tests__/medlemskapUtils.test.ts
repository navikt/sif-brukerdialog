import { YesOrNo } from '@sif/rhf';
import { dateToISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import {
    cleanupMedlemskapFormValues,
    getMedlemskapDateRanges,
    MedlemskapValidationError,
    toMedlemskapFormValues,
    toMedlemskapSøknadsdata,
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

describe('Mapping av medlemskap', () => {
    const sverige = bosted('2026-01-10', '2026-02-10');

    it('beholder tidligere opphold når søkeren svarer nei på framtidige opphold', () => {
        const søknadsdata = {
            harBoddIUtlandetSiste12Mnd: true,
            utenlandsoppholdSiste12Mnd: [sverige],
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
                utenlandsoppholdSiste12Mnd: [sverige],
                skalBoUtenforNorgeNeste12Mnd: YesOrNo.YES,
                utenlandsoppholdNeste12Mnd: [sverige],
            }),
        ).toEqual({
            harBoddIUtlandetSiste12Mnd: false,
            utenlandsoppholdSiste12Mnd: [],
            skalBoIUtlandetNeste12Mnd: true,
            utenlandsoppholdNeste12Mnd: [sverige],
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

    it('gjenskaper ikke svar som ikke finnes i søknadsdata', () => {
        expect(toMedlemskapFormValues(undefined)).toEqual({});
    });
});
