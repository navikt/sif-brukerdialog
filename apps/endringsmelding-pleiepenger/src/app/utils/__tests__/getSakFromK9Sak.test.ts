import {
    ArbeidsgiverMedAnsettelseperioder,
    ArbeidstidEnkeltdagMap,
    ArbeidstidPerDag,
    K9SakArbeidstidPeriodeMap,
} from '@app/types';
import {
    DateRange,
    dateRangeToISODateRange,
    dateToISODate,
    Duration,
    durationToISODuration,
    ISODateRangeToDateRange,
    ISODateToDate,
    ISODuration,
    ISODurationToDuration,
} from '@navikt/sif-common-utils';

import { durationToISODurationMedSekunder } from '../durationMedSekunderUtils';
import { _getSakFromK9Sak } from '../getSakFromK9Sak';

const {
    getEndringsperiodeForArbeidsgiver,
    trimArbeidstidTilTillattEndringsperiode,
    getArbeidstidPerioderIDateRange,
    grupperArbeidstidPerioder,
    getArbeidstidEnkeltdagMapFromPerioder,
    getArbeidsukeFromEnkeltdagerIUken,
    getArbeidsukerFromEnkeltdager,
    erArbeidsgiverInnenforSøknadsperioder,
    getPerioderMedArbeidstid,
    getFeriedagerFromLovbestemtFerie,
} = _getSakFromK9Sak;

const faktiskISODuration: ISODuration = 'PT2H0M';
const normaltISODuration: ISODuration = 'PT7H30M';

const faktiskArbeidTimerPerDag: Duration = ISODurationToDuration(faktiskISODuration);
const jobberNormaltTimerPerDag: Duration = ISODurationToDuration(normaltISODuration);
const jobberNormaltTimerPerDagISO = normaltISODuration;

describe('getSakFromK9Sak', () => {
    describe('getEndringsperiodeForArbeidsgiver', () => {
        const isoFrom = '2022-01-03';
        const isoTo = '2022-02-01';
        const isoSluttdato = '2022-01-17';

        const endringsperiode: DateRange = { from: ISODateToDate(isoFrom), to: ISODateToDate(isoTo) };
        it('beholder uendret endringsperiode hvis bruker er fortsatt ansatt', () => {
            const result = getEndringsperiodeForArbeidsgiver(endringsperiode, {
                ansettelsesperioder: [{ to: undefined }],
            } as ArbeidsgiverMedAnsettelseperioder);
            expect(dateToISODate(result.from)).toEqual(isoFrom);
            expect(dateToISODate(result.to)).toEqual(isoTo);
        });
        it('justerer endringsperiode hvis sluttdato er før endringsperiode sluttdato', () => {
            const result = getEndringsperiodeForArbeidsgiver(endringsperiode, {
                ansettelsesperioder: [{ to: ISODateToDate(isoSluttdato) }],
            } as ArbeidsgiverMedAnsettelseperioder);
            expect(dateToISODate(result.from)).toEqual(isoFrom);
            expect(dateToISODate(result.to)).toEqual(isoSluttdato);
        });
        it('beholder uendret endringsperiode hvis sluttdato er etter endringsperiode sluttdato', () => {
            const result = getEndringsperiodeForArbeidsgiver(endringsperiode, {
                ansettelsesperioder: [{ to: ISODateToDate('2022-03-01') }],
            } as ArbeidsgiverMedAnsettelseperioder);
            expect(dateToISODate(result.from)).toEqual(isoFrom);
            expect(dateToISODate(result.to)).toEqual(isoTo);
        });
        it('korter ned til seneste sluttdato når denne er innenfor endringsperioden', () => {
            const result = getEndringsperiodeForArbeidsgiver(endringsperiode, {
                ansettelsesperioder: [
                    { from: ISODateToDate('2022-01-03'), to: ISODateToDate('2022-01-20') },
                    { from: ISODateToDate('2022-01-05'), to: ISODateToDate('2022-01-10') },
                ],
            } as ArbeidsgiverMedAnsettelseperioder);
            expect(dateToISODate(result.to)).toEqual('2022-01-20');
        });
        it('bruker seneste sluttdato ved overlappende ansettelsesperioder', () => {
            const result = getEndringsperiodeForArbeidsgiver(endringsperiode, {
                ansettelsesperioder: [
                    { from: ISODateToDate('2022-01-01'), to: ISODateToDate('2022-12-31') },
                    { from: ISODateToDate('2022-01-15'), to: ISODateToDate('2022-01-17') },
                ],
            } as ArbeidsgiverMedAnsettelseperioder);
            expect(dateToISODate(result.to)).toEqual(isoTo);
        });
        it('beholder endringsperioden når en overlappende ansettelsesperiode er åpen', () => {
            const result = getEndringsperiodeForArbeidsgiver(endringsperiode, {
                ansettelsesperioder: [
                    { from: ISODateToDate('2022-01-01') },
                    { from: ISODateToDate('2022-01-15'), to: ISODateToDate('2022-01-17') },
                ],
            } as ArbeidsgiverMedAnsettelseperioder);
            expect(dateToISODate(result.to)).toEqual(isoTo);
        });
        it('muterer ikke ansettelsesperioder', () => {
            const ansettelsesperioder = [{ to: ISODateToDate(isoSluttdato) }, { to: ISODateToDate('2022-01-10') }];
            getEndringsperiodeForArbeidsgiver(endringsperiode, {
                ansettelsesperioder,
            } as ArbeidsgiverMedAnsettelseperioder);
            expect(dateToISODate(ansettelsesperioder[0].to)).toEqual(isoSluttdato);
        });
    });

    describe('trimArbeidstidTilTillattEndringsperiode', () => {
        const isoPeriode1 = '2022-01-03/2022-01-14';
        const isoPeriode2 = '2022-01-17/2022-02-01';

        const perioder: K9SakArbeidstidPeriodeMap = {
            [isoPeriode1]: {
                faktiskArbeidTimerPerDag,
                jobberNormaltTimerPerDag,
                jobberNormaltTimerPerDagISO,
            },
            [isoPeriode2]: {
                faktiskArbeidTimerPerDag,
                jobberNormaltTimerPerDag,
                jobberNormaltTimerPerDagISO,
            },
        };
        it('beholder alle perioder når endringsperioden er større enn perioder på sak', () => {
            const tillattPeriode = ISODateRangeToDateRange('2021-12-31/2022-02-02');
            const result = trimArbeidstidTilTillattEndringsperiode(perioder, tillattPeriode);
            const keys = Object.keys(result);
            expect(keys[0]).toEqual(isoPeriode1);
            expect(keys[1]).toEqual(isoPeriode2);
        });
        it('endrer startdato i en periode hvis endringsperioden ikke dekker hele perioden', () => {
            const tillattPeriode = ISODateRangeToDateRange('2022-01-05/2022-02-02');
            const result = trimArbeidstidTilTillattEndringsperiode(perioder, tillattPeriode);
            const keys = Object.keys(result);
            expect(keys[0]).toEqual('2022-01-05/2022-01-14');
            expect(keys[1]).toEqual(isoPeriode2);
        });
        it('endrer start og sluttdato hvis endringsperioden ikke dekker alle perioder', () => {
            const tillattPeriode = ISODateRangeToDateRange('2022-01-05/2022-01-18');
            const result = trimArbeidstidTilTillattEndringsperiode(perioder, tillattPeriode);
            const keys = Object.keys(result);
            expect(keys[0]).toEqual('2022-01-05/2022-01-14');
            expect(keys[1]).toEqual('2022-01-17/2022-01-18');
        });
        it('returnerer tomt objekt hvis alle perioder er utenfor endringsperiode', () => {
            const tillattPeriode = ISODateRangeToDateRange('2022-02-02/2022-02-03');
            const result = trimArbeidstidTilTillattEndringsperiode(perioder, tillattPeriode);
            expect(Object.keys(result)).toHaveLength(0);
        });
    });

    describe('getPerioderMedArbeidstid', () => {
        const tillattEndringsperiode = ISODateRangeToDateRange('2022-01-03/2022-02-04');
        const perioder: K9SakArbeidstidPeriodeMap = {
            '2022-01-03/2022-01-07': {
                faktiskArbeidTimerPerDag,
                jobberNormaltTimerPerDag,
                jobberNormaltTimerPerDagISO,
            },
            '2022-01-24/2022-01-28': {
                faktiskArbeidTimerPerDag,
                jobberNormaltTimerPerDag,
                jobberNormaltTimerPerDagISO,
            },
        };

        it('utelater perioder hvor ingen dager er innenfor ansettelsesperiodene', () => {
            const ansettelsesperioder = [ISODateRangeToDateRange('2022-01-03/2022-01-07')];
            const result = getPerioderMedArbeidstid(perioder, tillattEndringsperiode, ansettelsesperioder);
            expect(result).toHaveLength(1);
            expect(dateToISODate(result[0].from)).toEqual('2022-01-03');
        });

        it('returnerer tom liste når ingen dager er innenfor ansettelsesperiodene', () => {
            const ansettelsesperioder = [ISODateRangeToDateRange('2022-02-01/2022-02-04')];
            const result = getPerioderMedArbeidstid(perioder, tillattEndringsperiode, ansettelsesperioder);
            expect(result).toHaveLength(0);
        });

        it('beholder perioder på hver side av et opphold i ansettelsen', () => {
            const ansettelsesperioder = [
                ISODateRangeToDateRange('2022-01-03/2022-01-07'),
                ISODateRangeToDateRange('2022-01-24/2022-01-28'),
            ];
            const result = getPerioderMedArbeidstid(perioder, tillattEndringsperiode, ansettelsesperioder);
            expect(result).toHaveLength(2);
        });
    });

    describe('getArbeidstidPerioderIDateRange', () => {
        const isoPeriode1 = '2022-01-03/2022-01-14';
        const isoPeriode2 = '2022-01-17/2022-02-01';

        const perioder: K9SakArbeidstidPeriodeMap = {
            [isoPeriode1]: {
                faktiskArbeidTimerPerDag,
                jobberNormaltTimerPerDag,
                jobberNormaltTimerPerDagISO,
            },
            [isoPeriode2]: {
                faktiskArbeidTimerPerDag,
                jobberNormaltTimerPerDag,
                jobberNormaltTimerPerDagISO,
            },
        };

        it('finner periode som starter i tidsrom', () => {
            const result = getArbeidstidPerioderIDateRange(ISODateRangeToDateRange('2022-01-03/2022-01-03'), perioder);
            const keys = Object.keys(result);
            expect(keys.length).toEqual(1);
            expect(keys[0]).toEqual('2022-01-03/2022-01-14');
        });
        it('returnerer {} hvis ingen perioder er innenfor tidsrom', () => {
            const result = getArbeidstidPerioderIDateRange(ISODateRangeToDateRange('2022-02-02/2022-02-07'), perioder);
            const keys = Object.keys(result);
            expect(keys.length).toEqual(0);
        });
        it('returnerer alle perioder hvis alle perioder er innenfor tidsrom', () => {
            const result = getArbeidstidPerioderIDateRange(ISODateRangeToDateRange('2022-01-03/2022-02-01'), perioder);
            const keys = Object.keys(result);
            expect(keys.length).toEqual(2);
            expect(keys[0]).toEqual('2022-01-03/2022-01-14');
            expect(keys[1]).toEqual('2022-01-17/2022-02-01');
        });
    });
    describe('grupperArbeidstidPerioder', () => {
        const isoPeriode1 = '2022-01-03/2022-01-14';
        const isoPeriode2 = '2022-01-17/2022-02-01';
        const isoPeriode3 = '2022-02-07/2022-02-11';

        const perioder: K9SakArbeidstidPeriodeMap = {
            [isoPeriode1]: {
                faktiskArbeidTimerPerDag,
                jobberNormaltTimerPerDag,
                jobberNormaltTimerPerDagISO,
            },
            [isoPeriode2]: {
                faktiskArbeidTimerPerDag,
                jobberNormaltTimerPerDag,
                jobberNormaltTimerPerDagISO,
            },
            [isoPeriode3]: {
                faktiskArbeidTimerPerDag,
                jobberNormaltTimerPerDag,
                jobberNormaltTimerPerDagISO,
            },
        };

        it('slår sammen perioder som er sammenhengende', () => {
            const result = grupperArbeidstidPerioder(perioder);
            expect(result.length).toEqual(2);
            expect(dateRangeToISODateRange(result[0].periode)).toEqual('2022-01-03/2022-02-01');
            expect(Object.keys(result[0].arbeidstidPerioder).length).toEqual(2);
            expect(dateRangeToISODateRange(result[1].periode)).toEqual('2022-02-07/2022-02-11');
        });
    });

    describe('getArbeidstidEnkeltdagMapFromPerioder', () => {
        const isoPeriode1 = '2022-01-03/2022-01-05';
        const isoPeriode2 = '2022-01-12/2022-01-12';
        const periode2ISODuration = 'PT2H30M';

        const perioder: K9SakArbeidstidPeriodeMap = {
            [isoPeriode1]: {
                faktiskArbeidTimerPerDag,
                jobberNormaltTimerPerDag,
                jobberNormaltTimerPerDagISO,
            },
            [isoPeriode2]: {
                faktiskArbeidTimerPerDag: ISODurationToDuration(periode2ISODuration),
                jobberNormaltTimerPerDag,
                jobberNormaltTimerPerDagISO,
            },
        };
        it('returnerer riktig alle enkeltdager', () => {
            const result = getArbeidstidEnkeltdagMapFromPerioder(perioder);
            const keys = Object.keys(result);
            expect(keys.length).toEqual(4);
            const dag1 = result[keys[0]];
            const dag4 = result[keys[3]];

            expect(durationToISODuration(dag1.faktisk!)).toEqual(faktiskISODuration);
            expect(durationToISODuration(dag1.normalt)).toEqual(normaltISODuration);
            expect(dag1.normaltISO).toEqual(normaltISODuration);

            expect(durationToISODuration(dag4.faktisk!)).toEqual(periode2ISODuration);
            expect(durationToISODuration(dag4.normalt)).toEqual(normaltISODuration);
        });
    });

    describe('getArbeidsukerFromEnkeltdager', () => {
        const ansettelsesperioder: DateRange[] = [
            { from: ISODateToDate('2022-01-01'), to: ISODateToDate('2023-01-31') },
        ];
        const arbeidstid: ArbeidstidPerDag = {
            faktisk: faktiskArbeidTimerPerDag,
            normalt: jobberNormaltTimerPerDag,
            normaltISO: jobberNormaltTimerPerDagISO,
        };
        const enkeltdag: ArbeidstidEnkeltdagMap = {
            '2022-01-03': arbeidstid,
        };
        const helUke: ArbeidstidEnkeltdagMap = {
            '2022-01-03': arbeidstid,
            '2022-01-04': arbeidstid,
            '2022-01-05': arbeidstid,
            '2022-01-06': arbeidstid,
            '2022-01-07': arbeidstid,
        };
        const flereUker: ArbeidstidEnkeltdagMap = {
            '2022-01-03': arbeidstid,
            '2022-01-04': arbeidstid,
            '2022-01-05': arbeidstid,
            '2022-01-06': arbeidstid,
            '2022-01-07': arbeidstid,
            '2022-01-10': arbeidstid,
            '2022-01-11': arbeidstid,
        };

        it('returnerer riktig for én enkeltdag', () => {
            const result = getArbeidsukerFromEnkeltdager(enkeltdag, ansettelsesperioder);
            expect(result.length).toEqual(1);
            const uke = result[0];
            expect(dateRangeToISODateRange(uke.periode)).toEqual('2022-01-03/2022-01-03');
            expect(uke.antallDagerMedArbeidstid).toEqual(1);
        });
        it('returnerer riktig for dager som går over én hel uke', () => {
            const result = getArbeidsukerFromEnkeltdager(helUke, ansettelsesperioder);
            expect(result.length).toEqual(1);
            const uke = result[0];
            expect(dateRangeToISODateRange(uke.periode)).toEqual('2022-01-03/2022-01-07');
            expect(uke.antallDagerMedArbeidstid).toEqual(5);
        });
        it('returnerer riktig for dager som går mer enn én uker', () => {
            const result = getArbeidsukerFromEnkeltdager(flereUker, ansettelsesperioder);
            expect(result.length).toEqual(2);
            const uke1 = result[0];
            const uke2 = result[1];
            expect(dateRangeToISODateRange(uke1.periode)).toEqual('2022-01-03/2022-01-09');
            expect(dateRangeToISODateRange(uke2.periode)).toEqual('2022-01-10/2022-01-11');
            expect(uke1.antallDagerMedArbeidstid).toEqual(5);
            expect(uke2.antallDagerMedArbeidstid).toEqual(2);
        });
    });

    describe('getArbeidsukeFromEnkeltdagerIUken', () => {
        const periodeEnDag: DateRange = ISODateRangeToDateRange('2022-01-03/2022-01-03');
        const periodeHelUke: DateRange = ISODateRangeToDateRange('2022-01-03/2022-01-07');

        const arbeidstid: ArbeidstidPerDag = {
            faktisk: faktiskArbeidTimerPerDag,
            normalt: jobberNormaltTimerPerDag,
            normaltISO: jobberNormaltTimerPerDagISO,
        };
        const enkeltdag: ArbeidstidEnkeltdagMap = {
            '2022-01-03': arbeidstid,
        };
        const helUke: ArbeidstidEnkeltdagMap = {
            '2022-01-03': arbeidstid,
            '2022-01-04': arbeidstid,
            '2022-01-05': arbeidstid,
            '2022-01-06': arbeidstid,
            '2022-01-07': arbeidstid,
        };

        it('returnerer riktig for én enkeltdag', () => {
            const uke = getArbeidsukeFromEnkeltdagerIUken(periodeEnDag, enkeltdag);
            expect(uke.antallDagerMedArbeidstid).toEqual(1);
            expect(durationToISODuration(uke.faktisk!.dag)).toEqual(durationToISODuration(arbeidstid.faktisk!));
            expect(durationToISODuration(uke.faktisk!.uke)).toEqual(durationToISODuration(arbeidstid.faktisk!));
            expect(durationToISODuration(uke.normalt.dag)).toEqual(durationToISODuration(arbeidstid.normalt));
            expect(durationToISODuration(uke.normalt.uke)).toEqual(durationToISODuration(arbeidstid.normalt));
        });

        it('fjerner dager som ikke er innenfor uken', () => {
            const uke = getArbeidsukeFromEnkeltdagerIUken(periodeEnDag, helUke);
            expect(uke.antallDagerMedArbeidstid).toEqual(1);
            expect(durationToISODuration(uke.faktisk!.dag)).toEqual(durationToISODuration(arbeidstid.faktisk!));
            expect(durationToISODuration(uke.faktisk!.uke)).toEqual(durationToISODuration(arbeidstid.faktisk!));
            expect(durationToISODuration(uke.normalt.dag)).toEqual(durationToISODuration(arbeidstid.normalt));
            expect(durationToISODuration(uke.normalt.uke)).toEqual(durationToISODuration(arbeidstid.normalt));
        });

        it('setter faktisk til undefined når ingen dager har faktisk arbeidstid', () => {
            const utenFaktisk: ArbeidstidEnkeltdagMap = {
                '2022-01-03': { normalt: jobberNormaltTimerPerDag, normaltISO: jobberNormaltTimerPerDagISO },
                '2022-01-04': { normalt: jobberNormaltTimerPerDag, normaltISO: jobberNormaltTimerPerDagISO },
            };
            const uke = getArbeidsukeFromEnkeltdagerIUken(periodeHelUke, utenFaktisk);
            expect(uke.faktisk).toBeUndefined();
            expect(durationToISODuration(uke.normalt.uke)).toEqual('PT15H0M');
        });

        it('returnerer riktig for én uke', () => {
            const uke = getArbeidsukeFromEnkeltdagerIUken(periodeHelUke, helUke);
            expect(uke.antallDagerMedArbeidstid).toEqual(5);
            expect(uke.isoDateRange).toEqual(dateRangeToISODateRange(periodeHelUke));
            expect(durationToISODuration(uke.faktisk!.dag)).toEqual(durationToISODuration(arbeidstid.faktisk!));
            expect(durationToISODuration(uke.faktisk!.uke)).toEqual('PT10H0M');
            expect(durationToISODuration(uke.normalt.dag)).toEqual(durationToISODuration(arbeidstid.normalt));
            expect(durationToISODuration(uke.normalt.uke)).toEqual('PT37H30M');
        });

        it('bevarer sekunder når arbeidstid summeres for uken', () => {
            const arbeidstidMedSekunder: ArbeidstidEnkeltdagMap = Object.fromEntries(
                Object.keys(helUke).map((isoDate) => [
                    isoDate,
                    {
                        faktisk: { hours: '7', minutes: '27', seconds: '36' },
                        normalt: { hours: '7', minutes: '27', seconds: '36' },
                        normaltISO: 'PT7H27M36S',
                    },
                ]),
            );
            const uke = getArbeidsukeFromEnkeltdagerIUken(periodeHelUke, arbeidstidMedSekunder);

            expect(durationToISODurationMedSekunder(uke.faktisk!.dag)).toEqual('PT7H27M36S');
            expect(durationToISODurationMedSekunder(uke.faktisk!.uke)).toEqual('PT37H18M0S');
            expect(durationToISODurationMedSekunder(uke.normalt.dag)).toEqual('PT7H27M36S');
            expect(durationToISODurationMedSekunder(uke.normalt.uke)).toEqual('PT37H18M0S');
        });
    });
    describe('erArbeidsgiverInnenforSøknadsperioder', () => {
        const søknadsperioder: DateRange[] = [
            ISODateRangeToDateRange('2020-01-01/2020-02-01'),
            ISODateRangeToDateRange('2020-04-01/2020-05-01'),
        ];
        const arbeidsgiver: ArbeidsgiverMedAnsettelseperioder = {
            ansettelsesperioder: [{ from: ISODateToDate('2019-01-01') }],
        } as ArbeidsgiverMedAnsettelseperioder;

        describe('uten ansattTom', () => {
            it('returnerer true når ansattFom er før søknadsperiode', () => {
                expect(erArbeidsgiverInnenforSøknadsperioder(arbeidsgiver, søknadsperioder)).toBeTruthy();
            });
            it('returnerer true når ansattFom er mellom to søknadsperiode', () => {
                expect(
                    erArbeidsgiverInnenforSøknadsperioder(
                        {
                            ansettelsesperioder: [{ from: ISODateToDate('2020-02-03') }],
                        } as ArbeidsgiverMedAnsettelseperioder,
                        søknadsperioder,
                    ),
                ).toBeTruthy();
            });
            it('returnerer true når ansattFom er i en søknadsperiode', () => {
                expect(
                    erArbeidsgiverInnenforSøknadsperioder(
                        {
                            ansettelsesperioder: [{ from: ISODateToDate('2020-03-02') }],
                        } as ArbeidsgiverMedAnsettelseperioder,
                        søknadsperioder,
                    ),
                ).toBeTruthy();
            });
            it('returnerer false når ansattFom er etter søknadsperiode', () => {
                expect(
                    erArbeidsgiverInnenforSøknadsperioder(
                        {
                            ansettelsesperioder: [{ from: ISODateToDate('2020-05-02') }],
                        } as ArbeidsgiverMedAnsettelseperioder,
                        søknadsperioder,
                    ),
                ).toBeFalsy();
            });
        });
        describe('med ansattTom', () => {
            it('returnerer true når ansattFom er før søknadsperiode og ansattTom er etter søknadsperioder', () => {
                expect(
                    erArbeidsgiverInnenforSøknadsperioder(
                        {
                            ansettelsesperioder: [
                                { from: ISODateToDate('2019-01-01'), to: ISODateToDate('2023-01-01') },
                            ],
                        } as ArbeidsgiverMedAnsettelseperioder,
                        søknadsperioder,
                    ),
                ).toBeTruthy();
            });
            it('returnerer true når ansattTom er i mellom søknadsperioder', () => {
                expect(
                    erArbeidsgiverInnenforSøknadsperioder(
                        {
                            ansettelsesperioder: [
                                { from: ISODateToDate('2019-01-01'), to: ISODateToDate('2020-03-01') },
                            ],
                        } as ArbeidsgiverMedAnsettelseperioder,
                        søknadsperioder,
                    ),
                ).toBeTruthy();
            });
            it('returnerer false når ansattTom er før søknadsperioder', () => {
                expect(
                    erArbeidsgiverInnenforSøknadsperioder(
                        {
                            ansettelsesperioder: [
                                {
                                    from: ISODateToDate('2019-01-01'),
                                    to: ISODateToDate('2019-12-31'),
                                },
                            ],
                        } as ArbeidsgiverMedAnsettelseperioder,
                        søknadsperioder,
                    ),
                ).toBeFalsy();
            });
            it('returnerer false når ansattFom og ansattTom er mellom to søknadsperioder', () => {
                expect(
                    erArbeidsgiverInnenforSøknadsperioder(
                        {
                            ansettelsesperioder: [
                                { from: ISODateToDate('2020-03-01'), to: ISODateToDate('2020-03-02') },
                            ],
                        } as ArbeidsgiverMedAnsettelseperioder,
                        søknadsperioder,
                    ),
                ).toBeFalsy();
            });
        });
    });

    describe('getFeriedagerFromLovbestemtFerie', () => {
        it('tar med alle dager i perioder hvor skalHaFerie er true', () => {
            const feriedager = getFeriedagerFromLovbestemtFerie([
                { ...ISODateRangeToDateRange('2026-09-14/2026-09-16'), skalHaFerie: true },
            ]);
            expect(Object.keys(feriedager)).toEqual(['2026-09-14', '2026-09-15', '2026-09-16']);
            expect(feriedager['2026-09-14'].skalHaFerie).toBe(true);
            expect(feriedager['2026-09-14'].liggerISak).toBe(true);
        });
        it('tar ikke med perioder hvor skalHaFerie er false', () => {
            const feriedager = getFeriedagerFromLovbestemtFerie([
                { ...ISODateRangeToDateRange('2026-09-14/2026-09-17'), skalHaFerie: false },
            ]);
            expect(Object.keys(feriedager)).toEqual([]);
        });
        it('tar kun med perioder hvor skalHaFerie er true når saken har begge deler', () => {
            const feriedager = getFeriedagerFromLovbestemtFerie([
                { ...ISODateRangeToDateRange('2026-09-14/2026-09-15'), skalHaFerie: false },
                { ...ISODateRangeToDateRange('2026-09-16/2026-09-17'), skalHaFerie: true },
            ]);
            expect(Object.keys(feriedager)).toEqual(['2026-09-16', '2026-09-17']);
        });
    });
});
