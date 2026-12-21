import { YesOrNo } from '@sif/rhf';
import { describe, expect, it } from 'vitest';

import type { KursFormValues, KursSøknadsdata } from '../types';
import {
    cleanupKursFormValues,
    getDatesInRange,
    getKursDatoLimits,
    isWeekendOnlyPeriod,
    toKursFormValues,
    toKursSøknadsdata,
    validateDateRangesWithinKursperioder,
    validateEnkeltdatoer,
    validateKursperioder,
} from '../utils';

const addDays = (isoDate: string, days: number): string => {
    const date = new Date(`${isoDate}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
};

const nextWeekday = (isoDate: string): string => {
    let date = isoDate;
    while ([0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay())) {
        date = addDays(date, 1);
    }
    return date;
};

const coursePeriodValues = (fraOgMed: string, tilOgMed: string): KursFormValues => ({
    kursholder: ' Ahus ',
    modus: 'PERIODE',
    kursperioder: [{ id: 'periode', fraOgMed, tilOgMed }],
    kursdager: [{ dato: addDays(tilOgMed, 20) }],
    reiserUtenforKursdager: YesOrNo.NO,
    reisedager: [],
    reisedagerBeskrivelse: '',
    skalTaUtFerieIPerioden: YesOrNo.NO,
    ferieuttak: [],
    skalOppholdeSegIUtlandetIPerioden: YesOrNo.NO,
    utenlandsoppholdIPerioden: [],
});

describe('kurssteg-mapping', () => {
    it('skal mappe periodemodus til summary-kompatible domeneverdier', () => {
        const start = nextWeekday(getKursDatoLimits().minDate);
        const end = nextWeekday(addDays(start, 4));
        const result = toKursSøknadsdata(coursePeriodValues(start, end));

        expect(result).toEqual({
            enkeltdagEllerPeriode: 'PERIODE',
            kursholder: ' Ahus ',
            søknadsperiode: { fraOgMed: start, tilOgMed: end },
            søknadsdatoer: getDatesInRange(start, end),
            kursperioder: [{ id: 'periode', fraOgMed: start, tilOgMed: end }],
            kursdager: [],
            reisedager: { reiserUtenforKursdager: false },
            ferieuttakIPerioden: { type: 'skalIkkeTaUtFerie', skalTaUtFerieIPerioden: false },
            utenlandsoppholdIPerioden: {
                type: 'harIkkeUtenlandsopphold',
                skalOppholdeSegIUtlandetIPerioden: false,
            },
        });
    });

    it('skal fjerne skjulte periodeverdier når enkeltdager er valgt', () => {
        const first = nextWeekday(getKursDatoLimits().minDate);
        const second = nextWeekday(addDays(first, 7));
        const values = coursePeriodValues(first, second);
        values.modus = 'ENKELTDAG';
        values.kursdager = [
            { id: 'second', dato: second },
            { id: 'first', dato: first },
        ];
        values.reiserUtenforKursdager = YesOrNo.YES;
        values.reisedager = [{ id: 'reise', dato: first }];
        values.reisedagerBeskrivelse = 'Lang reisevei';
        values.skalTaUtFerieIPerioden = YesOrNo.YES;
        values.ferieuttak = [{ id: 'ferie', fraOgMed: first, tilOgMed: second }];

        const result = toKursSøknadsdata(values);

        expect(result).toEqual({
            enkeltdagEllerPeriode: 'ENKELTDAG',
            kursholder: ' Ahus ',
            søknadsperiode: { fraOgMed: first, tilOgMed: second },
            søknadsdatoer: [first, second],
            kursperioder: [],
            kursdager: [
                { id: 'first', dato: first },
                { id: 'second', dato: second },
            ],
            reisedager: { reiserUtenforKursdager: false },
        });
        expect(result).not.toHaveProperty('ferieuttakIPerioden');
        expect(result).not.toHaveProperty('utenlandsoppholdIPerioden');
    });

    it('skal mappe reise, ferie og utenlandsopphold til stegdomeneverdier', () => {
        const start = nextWeekday(getKursDatoLimits().minDate);
        const end = nextWeekday(addDays(start, 2));
        const values = coursePeriodValues(start, end);
        values.reiserUtenforKursdager = YesOrNo.YES;
        values.reisedager = [{ id: 'reise', dato: start }];
        values.reisedagerBeskrivelse = 'Lang reisevei';
        values.skalTaUtFerieIPerioden = YesOrNo.YES;
        values.ferieuttak = [{ id: 'ferie', fraOgMed: start, tilOgMed: end }];
        values.skalOppholdeSegIUtlandetIPerioden = YesOrNo.YES;
        values.utenlandsoppholdIPerioden = [
            { id: 'utenland', fraOgMed: start, tilOgMed: end, landkode: 'SWE', landnavn: 'Sverige' },
        ];

        const result = toKursSøknadsdata(values);

        expect(result?.reisedager).toEqual({
            reiserUtenforKursdager: true,
            reisedager: [{ id: 'reise', dato: start }],
            reisedagerBeskrivelse: 'Lang reisevei',
        });
        expect(result?.ferieuttakIPerioden).toEqual({
            type: 'skalTaUtFerie',
            skalTaUtFerieIPerioden: true,
            ferieuttak: [{ id: 'ferie', fraOgMed: start, tilOgMed: end }],
        });
        expect(result?.utenlandsoppholdIPerioden).toEqual({
            type: 'harUtenlandsopphold',
            skalOppholdeSegIUtlandetIPerioden: true,
            utenlandsopphold: [{ fraOgMed: start, tilOgMed: end, landkode: 'SWE', landnavn: 'Sverige' }],
        });
    });

    it('skal bevare periodedata gjennom full mapping frem og tilbake', () => {
        const start = nextWeekday(getKursDatoLimits().minDate);
        const end = nextWeekday(addDays(start, 2));
        const data = toKursSøknadsdata(coursePeriodValues(start, end));

        const remapped = toKursSøknadsdata(toKursFormValues(data));

        expect(remapped).toEqual(data);
    });

    it('skal bevare enkeltdager gjennom full mapping frem og tilbake', () => {
        const start = nextWeekday(getKursDatoLimits().minDate);
        const values = coursePeriodValues(start, nextWeekday(addDays(start, 2)));
        values.modus = 'ENKELTDAG';
        values.kursdager = [
            { id: 'dag-2', dato: nextWeekday(addDays(start, 2)) },
            { id: 'dag-1', dato: start },
        ];
        const data = toKursSøknadsdata(values);

        const remapped = toKursSøknadsdata(toKursFormValues(data));

        expect(remapped).toEqual(data);
    });

    it('skal avvise overlappende kursperioder', () => {
        const start = nextWeekday(getKursDatoLimits().minDate);
        const middle = nextWeekday(addDays(start, 2));
        const end = nextWeekday(addDays(start, 4));

        expect(
            validateKursperioder([
                { fraOgMed: start, tilOgMed: middle },
                { fraOgMed: middle, tilOgMed: end },
            ]),
        ).toBe('overlap');
    });

    it('skal kjenne igjen en periode som bare består av én helg', () => {
        expect(isWeekendOnlyPeriod({ fraOgMed: '2026-03-07', tilOgMed: '2026-03-08' })).toBe(true);
        expect(isWeekendOnlyPeriod({ fraOgMed: '2026-03-06', tilOgMed: '2026-03-08' })).toBe(false);
    });

    it('skal avvise overlapp i ferie og utenlandsopphold', () => {
        const start = nextWeekday(getKursDatoLimits().minDate);
        const middle = nextWeekday(addDays(start, 2));
        const end = nextWeekday(addDays(start, 4));
        const course = [{ fraOgMed: start, tilOgMed: end }];

        expect(
            validateDateRangesWithinKursperioder(
                [
                    { fraOgMed: start, tilOgMed: middle },
                    { fraOgMed: middle, tilOgMed: end },
                ],
                course,
            ),
        ).toBe('overlap');
    });

    it('skal avvise samme reisedag flere ganger', () => {
        const start = nextWeekday(getKursDatoLimits().minDate);

        expect(validateEnkeltdatoer([{ dato: start }, { dato: start }], [{ fraOgMed: start, tilOgMed: start }])).toBe(
            'duplicateDate',
        );
    });

    it('skal rydde skjulte verdier med samme oppryddingsfunksjon som steget bruker', () => {
        const start = nextWeekday(getKursDatoLimits().minDate);
        const end = nextWeekday(addDays(start, 2));
        const values = coursePeriodValues(start, end);
        values.reiserUtenforKursdager = YesOrNo.NO;
        values.reisedager = [{ id: 'reise', dato: start }];
        values.reisedagerBeskrivelse = 'Skal fjernes';
        values.ferieuttak = [{ id: 'ferie', fraOgMed: start, tilOgMed: end }];

        const cleaned = cleanupKursFormValues(values);

        expect(cleaned.reisedager).toEqual([]);
        expect(cleaned.reisedagerBeskrivelse).toBe('');
        expect(cleaned.ferieuttak).toEqual([]);
    });

    it('skal bare gjenopprette skjulte verdier som gjelder for periodemodus', () => {
        const start = nextWeekday(getKursDatoLimits().minDate);
        const end = nextWeekday(addDays(start, 2));
        const data: KursSøknadsdata = {
            enkeltdagEllerPeriode: 'ENKELTDAG',
            kursholder: 'Ahus',
            søknadsperiode: { fraOgMed: start, tilOgMed: end },
            søknadsdatoer: [start, end],
            kursperioder: [],
            kursdager: [
                { id: 'en', dato: start },
                { id: 'to', dato: end },
            ],
            reisedager: {
                reiserUtenforKursdager: true,
                reisedager: [{ id: 'reise', dato: start }],
                reisedagerBeskrivelse: 'Skal ikke komme tilbake',
            },
            ferieuttakIPerioden: {
                type: 'skalTaUtFerie',
                skalTaUtFerieIPerioden: true,
                ferieuttak: [{ id: 'ferie', fraOgMed: start, tilOgMed: end }],
            },
        };

        const result = toKursFormValues(data);

        expect(result.modus).toBe('ENKELTDAG');
        expect(result.kursdager).toEqual(data.kursdager);
        expect(result.kursperioder).toEqual([{}]);
        expect(result.reiserUtenforKursdager).toBe(YesOrNo.UNANSWERED);
        expect(result.reisedager).toEqual([]);
        expect(result.ferieuttak).toEqual([]);
    });
});
