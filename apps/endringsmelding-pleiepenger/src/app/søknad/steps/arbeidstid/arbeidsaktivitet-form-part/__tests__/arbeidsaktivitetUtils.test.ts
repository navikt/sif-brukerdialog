import { ArbeidstidEndringMap, Arbeidsuke, PeriodeMedArbeidstid } from '@app/types';
import { ISODateRange } from '@navikt/sif-common-utils';
import { vi } from 'vitest';

import { getEndringerForArbeidsukeForm, harEndretArbeidstidIPeriode } from '../arbeidsaktivitetUtils';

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

    describe('harEndretArbeidstidIPeriode', () => {
        const uke: ISODateRange = '2023-01-02/2023-01-08';
        const periode = {
            from: new Date('2023-01-02'),
            to: new Date('2023-01-06'),
            arbeidsuker: {
                [uke]: {
                    isoDateRange: uke,
                    antallDagerMedArbeidstid: 5,
                    normalt: { uke: { hours: '37', minutes: '30' } },
                    faktisk: { uke: { hours: '15', minutes: '0', seconds: '40' } },
                } as Arbeidsuke,
            },
        } as PeriodeMedArbeidstid;

        it('regner ikke endring under ett minutt som endring', () => {
            expect(harEndretArbeidstidIPeriode(periode, { [uke]: { timer: 15 } })).toBe(false);
        });
        it('regner endring på ett minutt eller mer som endring', () => {
            expect(harEndretArbeidstidIPeriode(periode, { [uke]: { timer: 16 } })).toBe(true);
        });
        it('regner alle endringer for ukjent arbeidsforhold som endring', () => {
            expect(harEndretArbeidstidIPeriode(periode, { [uke]: { timer: 15 } }, true)).toBe(true);
        });
    });
});
