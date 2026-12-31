import { YesOrNo } from '@sif/rhf';
import { Næringstype } from '@sif/soknad-forms';
import { createISODuration, type ISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import {
    ArbeidsgiverType,
    type ArbeidssituasjonSøknadsdata,
    JobberIPeriodeSvar,
    type KursSøknadsdata,
    type Søknadsdata,
} from '../../../types/Soknadsdata';
import { SøknadStepId } from '../../../types/SoknadStepId';
import {
    cleanupArbeidstidFormValues,
    getAktivitetsdatoer,
    getArbeidstidAktiviteter,
    getArbeidstidsdatoer,
    getArbeidsuker,
    skalViseArbeidstid,
    toArbeidstidSøknadsdata,
} from '../arbeidstidStegUtils';
import type { ArbeidstidAktivitet } from '../types';

const aktiviteter: ArbeidstidAktivitet[] = [
    {
        id: '123',
        type: 'ANSATT',
        navn: 'Eksempel AS',
        normalarbeidstid: 37.5,
        fieldPrefix: 'ansattArbeidstid.0',
    },
];
const datoer = ['2026-10-01', '2026-10-02'] as ISODate[];

describe('arbeidstid mapping', () => {
    it('lar søkeren bare registrere fravær på ukedagene i kursperioden', () => {
        expect(getArbeidstidsdatoer(['2026-10-02', '2026-10-03', '2026-10-04', '2026-10-05'] as ISODate[])).toEqual([
            '2026-10-02',
            '2026-10-05',
        ]);
    });

    it('mapper redusert arbeidstid til daglige ISO-varigheter', () => {
        const result = toArbeidstidSøknadsdata(
            {
                ansattArbeidstid: [
                    {
                        id: '123',
                        navn: 'Eksempel AS',
                        jobberNormaltTimer: 37.5,
                        arbeidIPeriode: {
                            jobberIPerioden: JobberIPeriodeSvar.redusert,
                            enkeltdager: {
                                '2026-10-01': { hours: '2', minutes: '30' },
                                '2026-10-02': { hours: '1', minutes: '0' },
                            },
                        },
                    },
                ],
            },
            aktiviteter,
            datoer,
        );

        expect(result?.arbeidsgivere?.['123'].arbeidIPeriode).toEqual({
            jobberIPerioden: JobberIPeriodeSvar.redusert,
            enkeltdager: {
                '2026-10-01': 'PT2H30M',
                '2026-10-02': 'PT1H0M',
            },
        });
    });

    it('fjerner skjult varighet og dager utenfor kursdatoene', () => {
        const result = cleanupArbeidstidFormValues(
            {
                ansattArbeidstid: [
                    {
                        id: '123',
                        navn: 'Eksempel AS',
                        jobberNormaltTimer: 37.5,
                        arbeidIPeriode: {
                            jobberIPerioden: JobberIPeriodeSvar.somVanlig,
                            enkeltdager: {
                                '2026-10-03': { hours: '4', minutes: '0' },
                            },
                        },
                    },
                ],
            },
            aktiviteter,
            datoer,
        );

        expect(result.ansattArbeidstid?.[0].arbeidIPeriode).toEqual({
            jobberIPerioden: JobberIPeriodeSvar.somVanlig,
        });
    });

    it('beholder svar på samme arbeidsgiver når en tidligere arbeidsgiver blir skjult', () => {
        const gammelA: ArbeidstidAktivitet = aktiviteter[0];
        const gammelB: ArbeidstidAktivitet = {
            id: '456',
            type: 'ANSATT',
            navn: 'Andre AS',
            normalarbeidstid: 20,
            fieldPrefix: 'ansattArbeidstid.1',
        };
        const result = cleanupArbeidstidFormValues(
            {
                context: { aktiviteter: [gammelA, gammelB], søknadsdatoer: datoer },
                ansattArbeidstid: [
                    {
                        id: '123',
                        navn: 'Eksempel AS',
                        jobberNormaltTimer: 37.5,
                        arbeidIPeriode: { jobberIPerioden: JobberIPeriodeSvar.heltFravær },
                    },
                    {
                        id: '456',
                        navn: 'Andre AS',
                        jobberNormaltTimer: 20,
                        arbeidIPeriode: { jobberIPerioden: JobberIPeriodeSvar.somVanlig },
                    },
                ],
            },
            [{ ...gammelB, fieldPrefix: 'ansattArbeidstid.0' }],
            datoer,
        );

        expect(result.ansattArbeidstid?.[0]).toMatchObject({
            id: '456',
            arbeidIPeriode: { jobberIPerioden: JobberIPeriodeSvar.somVanlig },
        });
    });
});

const utenArbeid: ArbeidssituasjonSøknadsdata = {
    frilans: { type: 'erIkkeFrilanser' },
    selvstendig: { type: 'erIkkeSN' },
    opptjeningUtland: { type: 'harIkkeOpptjeningUtland' },
    utenlandskNæring: { type: 'harIkkeUtenlandskNæring' },
};
const kursperiode = { fraOgMed: '2026-03-02' as ISODate, tilOgMed: '2026-03-13' as ISODate };

const medSN = (fraOgMed: string, tilOgMed?: string): ArbeidssituasjonSøknadsdata => ({
    ...utenArbeid,
    selvstendig: {
        type: 'erSN',
        harFlereVirksomheter: false,
        jobberNormaltTimer: createISODuration('PT30H0M'),
        virksomhet: {
            id: 'virksomhet',
            navnPåVirksomheten: 'Virksomhet',
            fom: fraOgMed as ISODate,
            tom: tilOgMed as ISODate | undefined,
            registrertINorge: YesOrNo.YES,
            harRegnskapsfører: YesOrNo.NO,
            næringstype: Næringstype.ANNEN,
        },
    },
});

describe('arbeidstidsperiode for frilans og selvstendig', () => {
    it('viser frilans som slutter samme dag som kurset starter, bare for den dagen', () => {
        const [frilans] = getArbeidstidAktiviteter(
            {
                ...utenArbeid,
                frilans: {
                    type: 'sluttetISøknadsperiode',
                    startdato: '2025-01-01' as ISODate,
                    sluttdato: '2026-03-02' as ISODate,
                    jobberNormaltTimer: createISODuration('PT20H0M'),
                },
            },
            kursperiode,
        );

        expect(frilans.periode).toEqual({ fraOgMed: '2026-03-02', tilOgMed: '2026-03-02' });
        expect(getAktivitetsdatoer(frilans, ['2026-03-02', '2026-03-03'] as ISODate[])).toEqual(['2026-03-02']);
    });

    it('viser selvstendig fra virksomheten startet', () => {
        const [selvstendig] = getArbeidstidAktiviteter(medSN('2026-03-10'), kursperiode);

        expect(selvstendig.periode).toEqual({ fraOgMed: '2026-03-10', tilOgMed: '2026-03-13' });
    });

    it('viser selvstendig bare til virksomheten ble avsluttet', () => {
        const [selvstendig] = getArbeidstidAktiviteter(medSN('2025-01-01', '2026-03-05'), kursperiode);

        expect(selvstendig.periode).toEqual({ fraOgMed: '2026-03-02', tilOgMed: '2026-03-05' });
        expect(getAktivitetsdatoer(selvstendig, ['2026-03-05', '2026-03-06'] as ISODate[])).toEqual(['2026-03-05']);
    });

    it('skjuler selvstendig når virksomheten starter etter kurset', () => {
        expect(getArbeidstidAktiviteter(medSN('2026-03-14'), kursperiode)).toEqual([]);
    });
});

describe('getArbeidsuker', () => {
    it('deler uka ved månedsskifte og viser dager det ikke er søkt for som deaktiverte', () => {
        const uker = getArbeidsuker({ fraOgMed: '2026-03-30' as ISODate, tilOgMed: '2026-04-03' as ISODate }, [
            '2026-03-31',
            '2026-04-02',
        ] as ISODate[]);

        expect(uker).toEqual([
            {
                mandag: '2026-03-30',
                dager: [
                    { dato: '2026-03-30', erSøktFor: false },
                    { dato: '2026-03-31', erSøktFor: true },
                ],
            },
            {
                mandag: '2026-03-30',
                dager: [
                    { dato: '2026-03-30', erSøktFor: false },
                    { dato: '2026-03-31', erSøktFor: false },
                    { dato: '2026-04-01', erSøktFor: false },
                    { dato: '2026-04-02', erSøktFor: true },
                    { dato: '2026-04-03', erSøktFor: false },
                ],
            },
        ]);
    });

    it('viser ikke uker uten dager det er søkt for', () => {
        const uker = getArbeidsuker({ fraOgMed: '2026-03-02' as ISODate, tilOgMed: '2026-03-13' as ISODate }, [
            '2026-03-10',
        ] as ISODate[]);

        expect(uker.map(({ mandag }) => mandag)).toEqual(['2026-03-09']);
    });
});

describe('skalViseArbeidstid', () => {
    const ingenArbeid: ArbeidssituasjonSøknadsdata = {
        frilans: { type: 'erIkkeFrilanser' },
        selvstendig: { type: 'erIkkeSN' },
        opptjeningUtland: { type: 'harIkkeOpptjeningUtland' },
        utenlandskNæring: { type: 'harIkkeUtenlandskNæring' },
    };

    const kursFraOgMed1Mars: KursSøknadsdata = {
        søknadsperiode: { fraOgMed: '2026-03-01' as ISODate, tilOgMed: '2026-03-10' as ISODate },
        søknadsdatoer: [],
        kursholder: 'Testinstitusjon',
        enkeltdagEllerPeriode: 'PERIODE',
        kursperioder: [{ id: 'periode', fraOgMed: '2026-03-01' as ISODate, tilOgMed: '2026-03-10' as ISODate }],
        kursdager: [],
        reisedager: { reiserUtenforKursdager: false },
    };

    const frilansSomSlutter = (sluttdato: string): Søknadsdata => ({
        [SøknadStepId.KURS]: kursFraOgMed1Mars,
        [SøknadStepId.ARBEIDSSITUASJON]: {
            ...ingenArbeid,
            frilans: {
                type: 'sluttetISøknadsperiode',
                startdato: '2025-01-01' as ISODate,
                sluttdato: sluttdato as ISODate,
                jobberNormaltTimer: createISODuration('PT20H0M'),
            },
        },
    });

    it('skjuler arbeidstid når det ikke finnes aktivt arbeid i perioden', () => {
        expect(skalViseArbeidstid({ [SøknadStepId.ARBEIDSSITUASJON]: ingenArbeid })).toBe(false);
    });

    it('viser arbeidstid for en arbeidsgiver som er ansatt i søknadsperioden', () => {
        const søknadsdata: Søknadsdata = {
            [SøknadStepId.ARBEIDSSITUASJON]: {
                ...ingenArbeid,
                arbeidsgivere: {
                    arbeidsgiver: {
                        erAnsattISøknadsperiode: true,
                        jobberNormaltTimer: createISODuration('PT37H30M'),
                        arbeidsgiver: {
                            id: '123',
                            type: ArbeidsgiverType.ORGANISASJON,
                            navn: 'Arbeidsgiver',
                            organisasjonsnummer: '123',
                        },
                    },
                },
            },
        };
        expect(skalViseArbeidstid(søknadsdata)).toBe(true);
    });

    it('viser arbeidstid når frilans slutter etter at kurset starter', () => {
        expect(skalViseArbeidstid(frilansSomSlutter('2026-03-02'))).toBe(true);
    });

    it('skjuler arbeidstid når frilans er eneste aktivitet og slutter samme dag som kurset starter', () => {
        expect(skalViseArbeidstid(frilansSomSlutter('2026-03-01'))).toBe(false);
    });
});
