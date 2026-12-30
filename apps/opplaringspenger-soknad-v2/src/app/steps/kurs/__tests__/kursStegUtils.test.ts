import { YesOrNo } from '@sif/rhf';
import type { ISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import type { KursFormValues, KursSøknadsdata } from '../types';
import {
    cleanupKursFormValues,
    isWeekendOnlyPeriod,
    toKursFormValues,
    toKursSøknadsdata,
    validateDateRangesWithinKursperioder,
    validateEnkeltdatoer,
    validateKursperioder,
} from '../utils';

// Mandag 2. mars til fredag 6. mars 2026
const MANDAG = '2026-03-02' as ISODate;
const ONSDAG = '2026-03-04' as ISODate;
const FREDAG = '2026-03-06' as ISODate;
const MANDAG_UKEN_ETTER = '2026-03-09' as ISODate;

/** Kurs i periodemodus fra mandag til fredag, der alle tilleggsspørsmål er besvart med nei. */
const lagKursFormValues = (overstyringer: Partial<KursFormValues> = {}): KursFormValues => ({
    kursholder: ' Ahus ',
    enkeltdagEllerPeriode: 'PERIODE',
    kursperioder: [{ id: 'periode', fraOgMed: MANDAG, tilOgMed: FREDAG }],
    kursdager: [{ dato: '2026-03-26' as ISODate }],
    reiserUtenforKursdager: YesOrNo.NO,
    reisedager: [],
    reisedagerBeskrivelse: '',
    skalTaUtFerieIPerioden: YesOrNo.NO,
    ferieuttak: [],
    skalOppholdeSegIUtlandetIPerioden: YesOrNo.NO,
    utenlandsoppholdIPerioden: [],
    ...overstyringer,
});

const tilSøknadsdata = (values: KursFormValues) => toKursSøknadsdata(values, []);

describe('kurssteg-mapping', () => {
    it('lagrer uuid når kursholder er valgt fra listen, men ikke ved fritekst', () => {
        const institusjoner = [{ navn: 'Ahus', uuid: 'ahus-id' }];

        expect(toKursSøknadsdata(lagKursFormValues({ kursholder: 'Ahus' }), institusjoner)?.institusjonUuid).toBe(
            'ahus-id',
        );
        expect(
            toKursSøknadsdata(lagKursFormValues({ kursholder: 'Annet sted' }), institusjoner)?.institusjonUuid,
        ).toBeUndefined();
    });

    it('gir ingen søknadsdata når ingen kursperiode er komplett', () => {
        expect(
            tilSøknadsdata(
                lagKursFormValues({ kursperioder: [{ id: 'periode', fraOgMed: MANDAG, tilOgMed: '' as ISODate }] }),
            ),
        ).toBeUndefined();
    });

    it('mapper periodemodus til søknadsdata og tar ikke med skjulte kursdager', () => {
        expect(tilSøknadsdata(lagKursFormValues())).toEqual({
            enkeltdagEllerPeriode: 'PERIODE',
            kursholder: ' Ahus ',
            søknadsperiode: { fraOgMed: MANDAG, tilOgMed: FREDAG },
            søknadsdatoer: ['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06'],
            kursperioder: [{ id: 'periode', fraOgMed: MANDAG, tilOgMed: FREDAG }],
            kursdager: [],
            reisedager: { reiserUtenforKursdager: false },
            ferieuttakIPerioden: { skalTaUtFerieIPerioden: false },
            utenlandsoppholdIPerioden: {
                skalOppholdeSegIUtlandetIPerioden: false,
            },
        });
    });

    it('fjerner skjulte periodeverdier og sorterer kursdagene når enkeltdager er valgt', () => {
        const values = lagKursFormValues({
            enkeltdagEllerPeriode: 'ENKELTDAG',
            kursdager: [
                { id: 'andre', dato: MANDAG_UKEN_ETTER },
                { id: 'første', dato: MANDAG },
            ],
            reiserUtenforKursdager: YesOrNo.YES,
            reisedager: [{ id: 'reise', dato: MANDAG }],
            reisedagerBeskrivelse: 'Lang reisevei',
            skalTaUtFerieIPerioden: YesOrNo.YES,
            ferieuttak: [{ id: 'ferie', fraOgMed: MANDAG, tilOgMed: MANDAG_UKEN_ETTER }],
        });

        expect(tilSøknadsdata(values)).toEqual({
            enkeltdagEllerPeriode: 'ENKELTDAG',
            kursholder: ' Ahus ',
            søknadsperiode: { fraOgMed: MANDAG, tilOgMed: MANDAG_UKEN_ETTER },
            søknadsdatoer: [MANDAG, MANDAG_UKEN_ETTER],
            kursperioder: [],
            kursdager: [
                { id: 'første', dato: MANDAG },
                { id: 'andre', dato: MANDAG_UKEN_ETTER },
            ],
            reisedager: { reiserUtenforKursdager: false },
        });
    });

    it('mapper reise, ferie og utenlandsopphold', () => {
        const values = lagKursFormValues({
            reiserUtenforKursdager: YesOrNo.YES,
            reisedager: [{ id: 'reise', dato: MANDAG }],
            reisedagerBeskrivelse: 'Lang reisevei',
            skalTaUtFerieIPerioden: YesOrNo.YES,
            ferieuttak: [{ id: 'ferie', fraOgMed: ONSDAG, tilOgMed: FREDAG }],
            skalOppholdeSegIUtlandetIPerioden: YesOrNo.YES,
            utenlandsoppholdIPerioden: [
                { id: 'utland', fraOgMed: ONSDAG, tilOgMed: FREDAG, landkode: 'SWE', landnavn: 'Sverige' },
            ],
        });

        const result = tilSøknadsdata(values);

        expect(result?.reisedager).toEqual({
            reiserUtenforKursdager: true,
            reisedager: [{ id: 'reise', dato: MANDAG }],
            reisedagerBeskrivelse: 'Lang reisevei',
        });
        expect(result?.ferieuttakIPerioden).toEqual({
            skalTaUtFerieIPerioden: true,
            ferieuttak: [{ id: 'ferie', fraOgMed: ONSDAG, tilOgMed: FREDAG }],
        });
        expect(result?.utenlandsoppholdIPerioden).toEqual({
            skalOppholdeSegIUtlandetIPerioden: true,
            utenlandsopphold: [{ fraOgMed: ONSDAG, tilOgMed: FREDAG, landkode: 'SWE', landnavn: 'Sverige' }],
        });
    });

    it('gir samme søknadsdata etter mapping fram og tilbake i periodemodus', () => {
        const søknadsdata = tilSøknadsdata(lagKursFormValues());

        expect(tilSøknadsdata(toKursFormValues(søknadsdata))).toEqual(søknadsdata);
    });

    it('gir samme søknadsdata etter mapping fram og tilbake med enkeltdager', () => {
        const søknadsdata = tilSøknadsdata(
            lagKursFormValues({
                enkeltdagEllerPeriode: 'ENKELTDAG',
                kursdager: [
                    { id: 'dag-2', dato: ONSDAG },
                    { id: 'dag-1', dato: MANDAG },
                ],
            }),
        );

        expect(tilSøknadsdata(toKursFormValues(søknadsdata))).toEqual(søknadsdata);
    });

    it('gjenoppretter ikke skjulte reisedager og ferie når enkeltdager er valgt', () => {
        const søknadsdata: KursSøknadsdata = {
            enkeltdagEllerPeriode: 'ENKELTDAG',
            kursholder: 'Ahus',
            søknadsperiode: { fraOgMed: MANDAG, tilOgMed: ONSDAG },
            søknadsdatoer: [MANDAG, ONSDAG],
            kursperioder: [],
            kursdager: [
                { id: 'en', dato: MANDAG },
                { id: 'to', dato: ONSDAG },
            ],
            reisedager: {
                reiserUtenforKursdager: true,
                reisedager: [{ id: 'reise', dato: MANDAG }],
                reisedagerBeskrivelse: 'Skal ikke komme tilbake',
            },
            ferieuttakIPerioden: {
                skalTaUtFerieIPerioden: true,
                ferieuttak: [{ id: 'ferie', fraOgMed: MANDAG, tilOgMed: ONSDAG }],
            },
        };

        const result = toKursFormValues(søknadsdata);

        expect(result.enkeltdagEllerPeriode).toBe('ENKELTDAG');
        expect(result.kursdager).toEqual(søknadsdata.kursdager);
        expect(result.kursperioder).toEqual([{}]);
        expect(result.reiserUtenforKursdager).toBe(YesOrNo.UNANSWERED);
        expect(result.reisedager).toEqual([]);
        expect(result.ferieuttak).toEqual([]);
    });
});

describe('kurssteg-opprydding', () => {
    it('fjerner reisedager og ferie når spørsmålene er besvart med nei', () => {
        const values = lagKursFormValues({
            reiserUtenforKursdager: YesOrNo.NO,
            reisedager: [{ id: 'reise', dato: MANDAG }],
            reisedagerBeskrivelse: 'Skal fjernes',
            skalTaUtFerieIPerioden: YesOrNo.NO,
            ferieuttak: [{ id: 'ferie', fraOgMed: MANDAG, tilOgMed: ONSDAG }],
        });

        const cleaned = cleanupKursFormValues(values);

        expect(cleaned.reisedager).toEqual([]);
        expect(cleaned.reisedagerBeskrivelse).toBe('');
        expect(cleaned.ferieuttak).toEqual([]);
    });
});

describe('kurssteg-validering', () => {
    it('avviser overlappende kursperioder', () => {
        expect(
            validateKursperioder([
                { fraOgMed: MANDAG, tilOgMed: ONSDAG },
                { fraOgMed: ONSDAG, tilOgMed: FREDAG },
            ]),
        ).toBe('overlap');
    });

    it('avviser overlapp i ferie og utenlandsopphold', () => {
        expect(
            validateDateRangesWithinKursperioder(
                [
                    { fraOgMed: MANDAG, tilOgMed: ONSDAG },
                    { fraOgMed: ONSDAG, tilOgMed: FREDAG },
                ],
                [{ fraOgMed: MANDAG, tilOgMed: FREDAG }],
            ),
        ).toBe('overlap');
    });

    it('avviser samme reisedag flere ganger', () => {
        expect(
            validateEnkeltdatoer([{ dato: MANDAG }, { dato: MANDAG }], [{ fraOgMed: MANDAG, tilOgMed: MANDAG }]),
        ).toBe('duplicateDate');
    });

    it('kjenner igjen en periode som bare består av én helg', () => {
        expect(isWeekendOnlyPeriod({ fraOgMed: '2026-03-07', tilOgMed: '2026-03-08' })).toBe(true);
        expect(isWeekendOnlyPeriod({ fraOgMed: '2026-03-06', tilOgMed: '2026-03-08' })).toBe(false);
    });
});
