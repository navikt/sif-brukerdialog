import { UtenlandsoppholdÅrsak } from '@sif/soknad-forms';
import { dateToISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import {
    søkerKunHelgedager,
    validateFerieuttakIPerioden,
    validateUtenlandsoppholdIPerioden,
} from '../søknadsperiodeValidation';

const periode = { from: dateToISODate('2026-06-01'), to: dateToISODate('2026-06-30') };
const opphold = {
    type: 'utenfor_eøs' as const,
    id: 'opphold-1',
    fom: dateToISODate('2026-06-05'),
    tom: dateToISODate('2026-06-10'),
    landkode: 'USA',
    erUtenforEØS: true as const,
    erSammenMedBarnet: true,
    erBarnetInnlagt: false,
    årsak: UtenlandsoppholdÅrsak.ANNET,
};

describe('Søknadsperiodesvalidering', () => {
    it('oppdager en søknadsperiode som bare gjelder helgedager', () => {
        expect(søkerKunHelgedager(dateToISODate('2026-06-06'), dateToISODate('2026-06-07'))).toBe(true);
        expect(søkerKunHelgedager(dateToISODate('2026-06-07'), dateToISODate('2026-06-07'))).toBe(true);
        expect(søkerKunHelgedager(dateToISODate('2026-06-05'), dateToISODate('2026-06-07'))).toBe(false);
        expect(søkerKunHelgedager(dateToISODate('2026-01-31'), dateToISODate('2026-02-01'))).toBe(true);
        expect(søkerKunHelgedager(dateToISODate('2026-06-06'), dateToISODate('2026-06-14'))).toBe(false);
    });

    it('krever minst ett utenlandsopphold og ferieuttak', () => {
        expect(validateUtenlandsoppholdIPerioden(periode, [])).toBe('utenlandsopphold_ikke_registrert');
        expect(validateFerieuttakIPerioden(periode, [])).toBe('ferieuttak_ikke_registrert');
    });

    it('oppdager overlapp og perioder utenfor søknadsperioden', () => {
        expect(
            validateUtenlandsoppholdIPerioden(periode, [
                opphold,
                {
                    ...opphold,
                    id: 'opphold-2',
                    fom: dateToISODate('2026-06-09'),
                    tom: dateToISODate('2026-06-12'),
                },
            ]),
        ).toBe('utenlandsopphold_overlapper');
        expect(
            validateUtenlandsoppholdIPerioden(periode, [
                { ...opphold, fom: dateToISODate('2026-05-31'), tom: dateToISODate('2026-06-02') },
            ]),
        ).toBe('utenlandsopphold_utenfor_periode');
    });

    it('avviser samme startdag som en annen sluttdag for utenlandsopphold', () => {
        expect(
            validateUtenlandsoppholdIPerioden(periode, [
                opphold,
                {
                    ...opphold,
                    id: 'opphold-2',
                    fom: dateToISODate('2026-06-10'),
                    tom: dateToISODate('2026-06-12'),
                },
            ]),
        ).toBe('utenlandsopphold_overlapper_samme_start_slutt');
    });

    it('oppdager overlappende og utenforliggende ferie', () => {
        const ferie = [
            {
                id: 'ferie-1',
                from: dateToISODate('2026-06-05'),
                to: dateToISODate('2026-06-10'),
            },
            {
                id: 'ferie-2',
                from: dateToISODate('2026-06-09'),
                to: dateToISODate('2026-06-12'),
            },
        ];
        expect(validateFerieuttakIPerioden(periode, ferie)).toBe('ferieuttak_overlapper');
        expect(
            validateFerieuttakIPerioden(periode, [
                {
                    id: 'ferie-3',
                    from: dateToISODate('2026-06-28'),
                    to: dateToISODate('2026-07-01'),
                },
            ]),
        ).toBe('ferieuttak_utenfor_periode');
    });
});
