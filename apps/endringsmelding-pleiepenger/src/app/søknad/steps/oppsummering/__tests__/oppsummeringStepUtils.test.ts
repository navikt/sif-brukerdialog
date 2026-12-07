import { getArbeidsukeFromEnkeltdagerIUken } from '@app/utils/getSakFromK9Sak';
import { dateToISODate, getDatesInDateRange, ISODateRangeToDateRange } from '@navikt/sif-common-utils';
import { vi } from 'vitest';

import { oppsummeringStepUtils } from '../oppsummeringStepUtils';

vi.mock('@sif/env', () => {
    return {
        getRequiredEnv: () => '',
        getMaybeEnv: () => '',
        getCommonEnv: () => ({}),
        getSifInnsynBrowserEnv: () => ({}),
        getK9SakInnsynEnv: () => ({}),
    };
});

describe('oppsummeringStepUtils.getArbeidstidUkerItems', () => {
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
    const periodeData = {
        jobberNormaltTimerPerDag: 'PT7H30M',
        faktiskArbeidTimerPerDag: 'PT5H0M',
        _opprinneligNormaltPerDag: 'PT7H30M',
        _opprinneligFaktiskPerDag: 'PT1H30M',
    };
    /** Ferie tirsdag gir to perioder i samme uke */
    const perioder = {
        '2026-12-21/2026-12-21': periodeData,
        '2026-12-23/2026-12-25': periodeData,
    };

    it('viser perioder i samme uke som én uke med opprinnelig arbeidstid fra k9 og brukerens ukesum', () => {
        const items = oppsummeringStepUtils.getArbeidstidUkerItems(perioder, { [uke.isoDateRange]: uke });

        expect(items).toHaveLength(1);
        expect(items[0].isoDateRange).toBe('2026-12-21/2026-12-27');
        expect(items[0].opprinnelig).toEqual({
            normalt: { hours: '37', minutes: '30' },
            faktisk: { hours: '7', minutes: '30' },
        });
        expect(items[0].endret?.faktisk).toEqual({ hours: '20', minutes: '0' });
    });

    it('viser datoene for uka fra k9 og ikke kort uke når ferien ligger først i uka', () => {
        const items = oppsummeringStepUtils.getArbeidstidUkerItems(
            { '2026-12-22/2026-12-25': periodeData },
            { [uke.isoDateRange]: uke },
        );

        expect(items[0].isoDateRange).toBe('2026-12-21/2026-12-27');
        expect(items[0].erKortUke).toBe(false);
    });

    it('viser hver periode for seg når arbeidsforholdet ikke finnes i k9', () => {
        expect(oppsummeringStepUtils.getArbeidstidUkerItems(perioder)).toHaveLength(2);
    });
});

describe('oppsummeringStepUtils.erArbeidstidEndringerGyldig', () => {
    const periode = (faktiskArbeidTimerPerDag: string) => ({
        jobberNormaltTimerPerDag: 'PT7H30M',
        faktiskArbeidTimerPerDag,
        _opprinneligNormaltPerDag: 'PT7H30M',
    });

    it('er ugyldig når én av periodene har mer enn 24 timer per dag', () => {
        expect(
            oppsummeringStepUtils.erArbeidstidEndringerGyldig({
                arbeidstakerList: [
                    {
                        organisasjonsnummer: '123456789',
                        organisasjonsnavn: 'Arbeidsgiver',
                        _erUkjentArbeidsforhold: false,
                        arbeidstidInfo: {
                            perioder: {
                                '2026-12-21/2026-12-21': periode('PT30H0M'),
                                '2026-12-28/2026-12-30': periode('PT6H0M'),
                            },
                        },
                    },
                ],
            }),
        ).toBe(false);
    });
});
