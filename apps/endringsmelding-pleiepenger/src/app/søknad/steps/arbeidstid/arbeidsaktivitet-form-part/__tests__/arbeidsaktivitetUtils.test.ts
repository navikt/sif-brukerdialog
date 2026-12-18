import { ArbeidstidEndringMap, Arbeidsuke } from '@app/types';
import { getFeriedagerMapFromPerioder } from '@app/utils/ferieUtils';
import { getArbeidsukeFromEnkeltdagerIUken } from '@app/utils/getSakFromK9Sak';
import { getFeriedagerMeta } from '@app/utils/lovbestemtFerieUtils';
import { dateToISODate, getDatesInDateRange, ISODateRange, ISODateRangeToDateRange } from '@navikt/sif-common-utils';
import { vi } from 'vitest';

import { arbeidsaktivitetUtils, getEndringerForArbeidsukeForm } from '../arbeidsaktivitetUtils';

vi.mock('@sif/env', () => {
    return {
        getRequiredEnv: () => '',
        getMaybeEnv: () => '',
        getCommonEnv: () => ({}),
        getSifInnsynBrowserEnv: () => ({}),
        getK9SakInnsynEnv: () => ({}),
    };
});

describe('arbeidsaktivitetUtils', () => {
    describe('visning av uker med ferie', () => {
        const periode = ISODateRangeToDateRange('2026-12-21/2026-12-27');
        const uke = getArbeidsukeFromEnkeltdagerIUken(
            periode,
            Object.fromEntries(
                getDatesInDateRange(periode, true).map((dato) => [
                    dateToISODate(dato),
                    {
                        normalt: { hours: '7', minutes: '30' },
                        faktisk: { hours: '1', minutes: '30' },
                    },
                ]),
            ),
        );

        it('viser normal og faktisk arbeidstid fra backend uendret, og fordeler endringen på dagene uten ferie', () => {
            const feriedager = getFeriedagerMapFromPerioder(
                [ISODateRangeToDateRange('2026-12-21/2026-12-22')],
                true,
                true,
            );
            const [item] = arbeidsaktivitetUtils.getArbeidstidUkerItemFromArbeidsuker(
                { [uke.isoDateRange]: uke },
                { [uke.isoDateRange]: { timer: 7.5 } },
                { feriedager, feriedagerMeta: getFeriedagerMeta(feriedager) },
            );

            expect(item.antallDagerMedArbeidstid).toBe(3);
            expect(item.opprinnelig).toEqual({
                normalt: { hours: '37', minutes: '30' },
                faktisk: { hours: '7', minutes: '30' },
            });
            expect(item.endret?.faktisk).toEqual({ hours: '7', minutes: '30' });
        });

        it('lar ikke brukeren endre arbeidstid når alle arbeidsdagene er ferie', () => {
            const feriedager = getFeriedagerMapFromPerioder([periode], true, true);
            const [item] = arbeidsaktivitetUtils.getArbeidstidUkerItemFromArbeidsuker(
                { [uke.isoDateRange]: uke },
                { [uke.isoDateRange]: { timer: 7.5 } },
                { feriedager, feriedagerMeta: getFeriedagerMeta(feriedager) },
            );

            expect(item.kanEndres).toBe(false);
            expect(item.endret).toBeUndefined();
            expect(item.opprinnelig.normalt).toEqual({ hours: '37', minutes: '30' });
        });

        it('beholder opprinnelige uketimer og mulighet for endring for nye arbeidsforhold med ferie', () => {
            const feriedager = getFeriedagerMapFromPerioder([periode], true, true);
            const [item] = arbeidsaktivitetUtils.getArbeidstidUkerItemFromArbeidsuker(
                { [uke.isoDateRange]: uke },
                { [uke.isoDateRange]: { timer: 7.5 } },
                { feriedager, feriedagerMeta: getFeriedagerMeta(feriedager) },
                true,
            );

            expect(item.antallDagerMedArbeidstid).toBe(5);
            expect(item.kanEndres).toBe(true);
            expect(item.opprinnelig.normalt).toEqual({ hours: '37', minutes: '30' });
            expect(item.endret?.faktisk).toEqual({ hours: '7', minutes: '30' });
        });
    });

    describe('getEndringerForArbeidsukeForm', () => {
        const uke1: ISODateRange = '2023-01-02/2023-01-08';
        const uke2: ISODateRange = '2023-01-09/2023-01-15';
        const uke3: ISODateRange = '2023-01-16/2023-01-22';

        const arbUke1: Arbeidsuke = { isoDateRange: uke1 } as Arbeidsuke;
        const arbUke2: Arbeidsuke = { isoDateRange: uke2 } as Arbeidsuke;
        const arbUke3: Arbeidsuke = { isoDateRange: uke3 } as Arbeidsuke;

        const endringer: ArbeidstidEndringMap = {
            [uke1]: {
                timer: 20,
            },
            [uke2]: {
                timer: 20,
            },
            [uke3]: {
                timer: 22,
            },
        };

        it('returnerer én endring hvis alle endringer er like', () => {
            const result = getEndringerForArbeidsukeForm([arbUke1, arbUke2], endringer);
            expect(result).toBeDefined();
        });
        it('returnerer undefined hvis noen endringer er ulike', () => {
            const result = getEndringerForArbeidsukeForm([arbUke1, arbUke2, arbUke3], endringer);
            expect(result).toBeUndefined();
        });
        it('returnerer én endring hvis det bare er én arbeidsuke, og endring finnes', () => {
            const result = getEndringerForArbeidsukeForm([arbUke1], endringer);
            expect(result).toBeDefined();
        });
        it('returnerer undefined hvis det bare er én arbeidsuke, og ingen endring finnes', () => {
            const result = getEndringerForArbeidsukeForm([arbUke1], {});
            expect(result).toBeUndefined();
        });
    });
});
