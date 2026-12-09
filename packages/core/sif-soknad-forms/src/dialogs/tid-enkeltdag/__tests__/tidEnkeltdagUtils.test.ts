import { ISODate, ISODateRangeToDateRange as periode } from '@sif/utils';

import { getDagerMedNyTid, getGjentagendeDager } from '../tidEnkeltdagUtils';
import { GjentagelseType } from '../types';

const iso = (dato: string) => dato as ISODate;

describe('tidEnkeltdagUtils', () => {
    describe('getGjentagendeDager', () => {
        const søknadsperiode = periode('2022-01-01/2022-02-28');
        const endringsperiodeIMåned = periode('2022-01-10/2022-01-31');
        const dato = iso('2022-01-13'); // torsdag

        it('returnerer kun valgt dato når ingen gjentagelse', () => {
            expect(getGjentagendeDager(søknadsperiode, endringsperiodeIMåned, dato)).toEqual(['2022-01-13']);
        });

        it('sammeDagUtMånedFom gjentar samme ukedag fra dato til slutten av endringsperioden', () => {
            const result = getGjentagendeDager(søknadsperiode, endringsperiodeIMåned, dato, {
                gjentagelsetype: GjentagelseType.sammeDagUtMånedFom,
            });
            expect(result).toEqual(['2022-01-13', '2022-01-20', '2022-01-27']);
        });

        it('sammeDagUtSøknadsperiodenFom gjentar samme ukedag fra dato til slutten av søknadsperioden', () => {
            const result = getGjentagendeDager(søknadsperiode, endringsperiodeIMåned, dato, {
                gjentagelsetype: GjentagelseType.sammeDagUtSøknadsperiodenFom,
            });
            expect(result).toEqual([
                '2022-01-13',
                '2022-01-20',
                '2022-01-27',
                '2022-02-03',
                '2022-02-10',
                '2022-02-17',
                '2022-02-24',
            ]);
        });

        it('heleUken returnerer alle ukedager i uken til valgt dato', () => {
            const result = getGjentagendeDager(søknadsperiode, endringsperiodeIMåned, dato, {
                gjentagelsetype: GjentagelseType.heleUken,
            });
            expect(result).toEqual(['2022-01-10', '2022-01-11', '2022-01-12', '2022-01-13', '2022-01-14']);
        });

        it('heleUken tar med dager i neste måned når uken går over to måneder', () => {
            const result = getGjentagendeDager(søknadsperiode, endringsperiodeIMåned, iso('2022-01-31'), {
                gjentagelsetype: GjentagelseType.heleUken,
            });
            expect(result).toEqual(['2022-01-31', '2022-02-01', '2022-02-02', '2022-02-03', '2022-02-04']);
        });

        it('heleUken tar med dager i forrige måned når uken går over to måneder', () => {
            const result = getGjentagendeDager(søknadsperiode, periode('2022-02-01/2022-02-28'), iso('2022-02-02'), {
                gjentagelsetype: GjentagelseType.heleUken,
            });
            expect(result).toEqual(['2022-01-31', '2022-02-01', '2022-02-02', '2022-02-03', '2022-02-04']);
        });

        it('heleUken avgrenses til søknadsperioden', () => {
            const kortSøknadsperiode = periode('2022-01-12/2022-02-01');
            const måned = periode('2022-01-12/2022-01-31');
            const gjentagelse = { gjentagelsetype: GjentagelseType.heleUken };

            expect(getGjentagendeDager(kortSøknadsperiode, måned, iso('2022-01-13'), gjentagelse)).toEqual([
                '2022-01-12',
                '2022-01-13',
                '2022-01-14',
            ]);
            expect(getGjentagendeDager(kortSøknadsperiode, måned, iso('2022-01-31'), gjentagelse)).toEqual([
                '2022-01-31',
                '2022-02-01',
            ]);
        });

        it('heleMåneden returnerer alle ukedager i endringsperioden', () => {
            const result = getGjentagendeDager(søknadsperiode, endringsperiodeIMåned, dato, {
                gjentagelsetype: GjentagelseType.heleMåneden,
            });
            expect(result).toHaveLength(16);
            expect(result[0]).toEqual('2022-01-10');
            expect(result[result.length - 1]).toEqual('2022-01-31');
        });

        it('alleDagerUtSøknadsperioden returnerer alle ukedager fra dato til slutten av søknadsperioden', () => {
            const result = getGjentagendeDager(søknadsperiode, endringsperiodeIMåned, dato, {
                gjentagelsetype: GjentagelseType.alleDagerUtSøknadsperioden,
            });
            expect(result[0]).toEqual('2022-01-13');
            expect(result[result.length - 1]).toEqual('2022-02-28');
            expect(result.every((d) => [1, 2, 3, 4, 5].includes(new Date(d).getDay()))).toBe(true);
        });
    });

    describe('getDagerMedNyTid', () => {
        it('setter varighet på alle dager som gjentas', () => {
            const result = getDagerMedNyTid(
                periode('2022-01-13/2022-01-20'),
                periode('2022-01-13/2022-01-20'),
                iso('2022-01-13'),
                { hours: '5', minutes: '0' },
                { gjentagelsetype: GjentagelseType.sammeDagUtMånedFom },
            );
            expect(result).toEqual({
                '2022-01-13': { hours: '5', minutes: '0' },
                '2022-01-20': { hours: '5', minutes: '0' },
            });
        });

        it('tar alltid med valgt dato, også uten gjentagelse', () => {
            const result = getDagerMedNyTid(
                periode('2022-01-01/2022-01-31'),
                periode('2022-01-10/2022-01-20'),
                iso('2022-01-13'),
                { hours: '3', minutes: '30' },
            );
            expect(result).toEqual({ '2022-01-13': { hours: '3', minutes: '30' } });
        });
    });
});
