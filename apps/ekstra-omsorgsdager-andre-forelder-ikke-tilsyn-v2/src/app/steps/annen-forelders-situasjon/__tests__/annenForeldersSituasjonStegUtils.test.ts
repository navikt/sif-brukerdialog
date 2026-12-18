import { AnnenForelderSituasjon } from '@app/types/Soknadsdata';
import { YesOrNo } from '@sif/rhf';
import { createISODate } from '@sif/utils';

import {
    erPeriodeKortereEnn6Maneder,
    situasjonBeskrivelseValidator,
    toAnnenForeldersSituasjonFormValues,
    toAnnenForeldersSituasjonSøknadsdata,
} from '../annenForeldersSituasjonStegUtils';

describe('situasjonen til den andre forelderen', () => {
    it('mapper kjent sluttdato for sykdom begge veier', () => {
        const søknadsdata = {
            situasjon: AnnenForelderSituasjon.SYKDOM,
            situasjonBeskrivelse: 'Langvarig sykdom',
            periodeFraOgMed: createISODate('2026-01-01'),
            periodeTilOgMed: createISODate('2026-12-31'),
        } as const;

        const formValues = toAnnenForeldersSituasjonFormValues(søknadsdata);
        expect(formValues).toMatchObject({
            situasjon: AnnenForelderSituasjon.SYKDOM,
            situasjonBeskrivelse: 'Langvarig sykdom',
            periodeFom: '2026-01-01',
            periodeTom: '2026-12-31',
            vetIkkeTom: false,
        });
        expect(toAnnenForeldersSituasjonSøknadsdata(formValues)).toEqual(søknadsdata);
    });

    it('bevarer eksplisitt nei på minst seks måneder', () => {
        const søknadsdata = {
            situasjon: AnnenForelderSituasjon.INNLAGT_I_HELSEINSTITUSJON,
            periodeFraOgMed: createISODate('2026-01-01'),
            periodeOver6Måneder: false,
        } as const;

        const formValues = toAnnenForeldersSituasjonFormValues(søknadsdata);
        expect(formValues.periodeMerEnn6Maneder).toBe(YesOrNo.NO);
        expect(toAnnenForeldersSituasjonSøknadsdata(formValues)).toEqual(søknadsdata);
    });

    it('bevarer eksplisitt ja på minst seks måneder', () => {
        const søknadsdata = {
            situasjon: AnnenForelderSituasjon.ANNET,
            situasjonBeskrivelse: 'En situasjon utenfor egen kontroll',
            periodeFraOgMed: createISODate('2026-01-01'),
            periodeOver6Måneder: true,
        } as const;

        const formValues = toAnnenForeldersSituasjonFormValues(søknadsdata);
        expect(formValues.periodeMerEnn6Maneder).toBe(YesOrNo.YES);
        expect(toAnnenForeldersSituasjonSøknadsdata(formValues)).toEqual(søknadsdata);
    });

    it('fjerner skjulte felter fra søknadsdata', () => {
        expect(
            toAnnenForeldersSituasjonSøknadsdata({
                situasjon: AnnenForelderSituasjon.FENGSEL,
                situasjonBeskrivelse: 'Skal ikke sendes',
                periodeFom: '01.01.2026',
                periodeTom: '31.12.2026',
                vetIkkeTom: false,
                periodeMerEnn6Maneder: YesOrNo.YES,
            }),
        ).toEqual({
            situasjon: AnnenForelderSituasjon.FENGSEL,
            periodeFraOgMed: '2026-01-01',
            periodeTilOgMed: '2026-12-31',
        });
    });

    it('godkjenner ikke ukjent sluttdato uten svar på varighet', () => {
        expect(
            toAnnenForeldersSituasjonSøknadsdata({
                situasjon: AnnenForelderSituasjon.SYKDOM,
                situasjonBeskrivelse: 'Langvarig sykdom',
                periodeFom: '01.01.2026',
                vetIkkeTom: true,
            }),
        ).toBeUndefined();
    });

    it('beregner om perioden er kortere enn seks måneder', () => {
        expect(erPeriodeKortereEnn6Maneder('2026-01-01', '2026-06-30')).toBe(false);
        expect(erPeriodeKortereEnn6Maneder('2026-01-01', '2026-06-29')).toBe(true);
        expect(erPeriodeKortereEnn6Maneder('31.01.2026', '29.07.2026')).toBe(true);
    });

    it('validerer beskrivelsens grenser og ugyldige tegn', () => {
        expect(situasjonBeskrivelseValidator('Abcd')).toBe('stringIsTooShort');
        expect(situasjonBeskrivelseValidator('Gyldig forklaring')).toBeUndefined();
        expect(situasjonBeskrivelseValidator('Beskrivelse med 🤖')).toBe('stringHasInvalidCharacters');
        expect(situasjonBeskrivelseValidator('A'.repeat(1001))).toBe('stringIsTooLong');
    });
});
