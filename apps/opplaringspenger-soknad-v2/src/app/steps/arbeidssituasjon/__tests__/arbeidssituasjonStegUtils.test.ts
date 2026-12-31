import { YesOrNo } from '@sif/rhf';
import { Næringstype, OpptjeningAktivitet, UtenlandskNæringstype, type Virksomhet } from '@sif/soknad-forms';
import { createISODuration, type ISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import { ArbeidsgiverType } from '../../../types/Soknadsdata';
import {
    cleanupArbeidssituasjonFormValues,
    erFrilanserISøknadsperiode,
    skalViseVerneplikt,
    toArbeidssituasjonFormValues,
    toArbeidssituasjonSøknadsdata,
} from '../arbeidssituasjonStegUtils';
import { normalTimerValidator } from '../arbeidssituasjonValidation';
import type { ArbeidssituasjonFormValues } from '../types';

const periode = { fraOgMed: '2026-10-01' as ISODate, tilOgMed: '2026-10-31' as ISODate };

describe('validering av normalarbeidstid', () => {
    it('krever minst ett minutt normalarbeidstid', () => {
        expect(normalTimerValidator({ hours: '0', minutes: '0' })).toBe('durationIsTooShort');
        expect(normalTimerValidator({ hours: '0', minutes: '1' })).toBeUndefined();
    });
});

describe('arbeidssituasjon mapping', () => {
    it('fjerner betingede relasjoner når svarene endres til nei', () => {
        const values: ArbeidssituasjonFormValues = {
            frilans: {
                harHattInntektSomFrilanser: YesOrNo.NO,
                startdato: '2026-01-01' as ISODate,
                jobberFortsattSomFrilans: YesOrNo.YES,
                jobberNormaltTimer: { hours: '37', minutes: '30' },
            },
            selvstendig: {
                harHattInntektSomSN: YesOrNo.NO,
                harFlereVirksomheter: YesOrNo.YES,
                jobberNormaltTimer: { hours: '10', minutes: '0' },
            },
            harOpptjeningUtland: YesOrNo.NO,
            opptjeningUtland: [
                {
                    id: 'utland',
                    navn: 'Utland AS',
                    opptjeningType: OpptjeningAktivitet.ARBEIDSTAKER,
                    landkode: 'SWE',
                    fom: '2025-09-01' as ISODate,
                    tom: '2025-10-01' as ISODate,
                },
            ],
            harUtenlandskNæring: YesOrNo.NO,
            utenlandskNæring: [
                {
                    id: 'næring',
                    navnPåVirksomheten: 'Svensk virksomhet',
                    næringstype: UtenlandskNæringstype.ANNEN,
                    land: 'SWE',
                    fraOgMed: '2024-01-01' as ISODate,
                    tilOgMed: '2025-01-01' as ISODate,
                },
            ],
        };

        const result = cleanupArbeidssituasjonFormValues(values, periode);

        expect(result.frilans).toEqual({ harHattInntektSomFrilanser: YesOrNo.NO });
        expect(result.selvstendig).toEqual({ harHattInntektSomSN: YesOrNo.NO });
        expect(result.opptjeningUtland).toEqual([]);
        expect(result.utenlandskNæring).toEqual([]);
    });

    describe('skalViseVerneplikt', () => {
        const ingenLønnsarbeid: ArbeidssituasjonFormValues = {
            ansatt_arbeidsforhold: [],
            frilans: { harHattInntektSomFrilanser: YesOrNo.NO },
            selvstendig: { harHattInntektSomSN: YesOrNo.NO },
        };

        it('viser verneplikt når alle arbeidssvar utelukker lønnsarbeid', () => {
            expect(skalViseVerneplikt(ingenLønnsarbeid, periode)).toBe(true);
        });

        it('viser ikke verneplikt før frilansspørsmålet er besvart', () => {
            const values = { ...ingenLønnsarbeid, frilans: { harHattInntektSomFrilanser: undefined } };
            expect(skalViseVerneplikt(values, periode)).toBe(false);
        });

        const frilansoppdrag = [{ id: 'oppdrag', type: ArbeidsgiverType.FRILANSOPPDRAG, navn: 'Oppdrag' }];

        it('viser verneplikt når søkeren har frilansoppdrag, men ikke har svart ja på frilans', () => {
            const values: ArbeidssituasjonFormValues = { ...ingenLønnsarbeid, frilans: {}, frilansoppdrag };
            expect(skalViseVerneplikt(values, periode)).toBe(true);
        });

        it('viser verneplikt når søkeren har frilansoppdrag og svarer nei på frilans', () => {
            const values: ArbeidssituasjonFormValues = { ...ingenLønnsarbeid, frilansoppdrag };
            expect(skalViseVerneplikt(values, periode)).toBe(true);
        });

        it('viser verneplikt når søkeren svarer ja på frilans uten startdato og sluttsvar', () => {
            const values: ArbeidssituasjonFormValues = {
                ...ingenLønnsarbeid,
                frilans: { harHattInntektSomFrilanser: YesOrNo.YES },
            };
            expect(skalViseVerneplikt(values, periode)).toBe(true);
        });

        it('viser ikke verneplikt når søkeren fortsatt jobber som frilanser', () => {
            const values: ArbeidssituasjonFormValues = {
                ...ingenLønnsarbeid,
                frilans: { harHattInntektSomFrilanser: YesOrNo.YES, jobberFortsattSomFrilans: YesOrNo.YES },
            };
            expect(skalViseVerneplikt(values, periode)).toBe(false);
        });
    });

    it('beholder landkoder i søknadsdata for opptjening og næring i utlandet', () => {
        const result = toArbeidssituasjonSøknadsdata(
            {
                frilans: { harHattInntektSomFrilanser: YesOrNo.NO },
                selvstendig: { harHattInntektSomSN: YesOrNo.NO },
                harOpptjeningUtland: YesOrNo.YES,
                opptjeningUtland: [
                    {
                        id: 'opptjening',
                        navn: 'Arbeidsgiver',
                        fom: '2026-01-01' as ISODate,
                        tom: '2026-02-01' as ISODate,
                        landkode: 'AUT',
                        opptjeningType: OpptjeningAktivitet.ARBEIDSTAKER,
                    },
                ],
                harUtenlandskNæring: YesOrNo.YES,
                utenlandskNæring: [
                    {
                        id: 'næring',
                        næringstype: UtenlandskNæringstype.FISKE,
                        navnPåVirksomheten: 'Fiske AS',
                        land: 'AUT',
                        fraOgMed: '2025-01-01' as ISODate,
                        erPågående: true,
                    },
                ],
            },
            periode,
        );

        expect(result?.opptjeningUtland).toMatchObject({
            opptjeningUtland: [{ landkode: 'AUT', fom: '2026-01-01', tom: '2026-02-01' }],
        });
        expect(result?.utenlandskNæring).toMatchObject({
            utenlandskNæring: [{ land: 'AUT', erPågående: true }],
        });
    });

    it('beholder virksomhetens identitet og svar når arbeidssituasjonen gjenopptas', () => {
        const virksomhet: Virksomhet = {
            id: 'opprinnelig-id',
            navnPåVirksomheten: 'Testvirksomhet',
            næringstype: Næringstype.ANNEN,
            fom: '2019-01-01' as ISODate,
            erPågående: true,
            registrertINorge: YesOrNo.NO,
            registrertILand: 'AUT',
            harRegnskapsfører: YesOrNo.UNANSWERED,
        };
        const data = toArbeidssituasjonSøknadsdata(
            {
                frilans: { harHattInntektSomFrilanser: YesOrNo.NO },
                selvstendig: {
                    harHattInntektSomSN: YesOrNo.YES,
                    harFlereVirksomheter: YesOrNo.YES,
                    jobberNormaltTimer: { hours: '30', minutes: '0' },
                    virksomhet,
                },
                harOpptjeningUtland: YesOrNo.NO,
                harUtenlandskNæring: YesOrNo.NO,
            },
            periode,
        );

        expect(data?.selvstendig).toMatchObject({ virksomhet, harFlereVirksomheter: true });
        expect(toArbeidssituasjonFormValues(data).selvstendig?.virksomhet).toEqual(virksomhet);
    });

    it('sender ikke normalarbeidstid for frilans som sluttet før kursperioden', () => {
        const result = toArbeidssituasjonSøknadsdata(
            {
                frilans: {
                    harHattInntektSomFrilanser: YesOrNo.YES,
                    startdato: '2026-01-01' as ISODate,
                    jobberFortsattSomFrilans: YesOrNo.NO,
                    sluttdato: '2026-09-01' as ISODate,
                    jobberNormaltTimer: { hours: '37', minutes: '30' },
                },
                frilansoppdrag: [
                    {
                        id: '1',
                        type: ArbeidsgiverType.FRILANSOPPDRAG,
                        navn: 'Oppdrag',
                    },
                ],
                selvstendig: { harHattInntektSomSN: YesOrNo.NO },
                harOpptjeningUtland: YesOrNo.NO,
                harUtenlandskNæring: YesOrNo.NO,
            },
            periode,
        );

        expect(result?.frilans).toEqual({
            type: 'sluttetFørSøknadsperiode',
            startdato: '2026-01-01' as ISODate,
            sluttdato: '2026-09-01' as ISODate,
        });
    });

    it('lagrer frilansoppdrag i søknadsdata og gjenoppretter dem i skjemaet', () => {
        const frilansoppdrag = [{ id: '1', type: ArbeidsgiverType.FRILANSOPPDRAG, navn: 'Oppdrag' }];
        const result = toArbeidssituasjonSøknadsdata(
            {
                frilans: {
                    harHattInntektSomFrilanser: YesOrNo.YES,
                    startdato: '2026-01-01' as ISODate,
                    jobberFortsattSomFrilans: YesOrNo.YES,
                    jobberNormaltTimer: { hours: '10', minutes: '0' },
                },
                frilansoppdrag,
                selvstendig: { harHattInntektSomSN: YesOrNo.NO },
                harOpptjeningUtland: YesOrNo.NO,
                harUtenlandskNæring: YesOrNo.NO,
            },
            periode,
        );

        expect(result?.frilansoppdrag).toEqual(frilansoppdrag);
        expect(toArbeidssituasjonFormValues(result).frilansoppdrag).toEqual(frilansoppdrag);
    });

    it('konverterer timer og minutter til desimaltimer i søknadsdata', () => {
        const arbeidsgiver = {
            id: '1',
            type: ArbeidsgiverType.ORGANISASJON,
            navn: 'Arbeidsgiver',
        };
        const result = toArbeidssituasjonSøknadsdata(
            {
                ansatt_arbeidsforhold: [
                    {
                        arbeidsgiver,
                        erAnsatt: YesOrNo.YES,
                        jobberNormaltTimer: { hours: '37', minutes: '30' },
                    },
                ],
                frilans: {
                    harHattInntektSomFrilanser: YesOrNo.YES,
                    startdato: '2026-01-01' as ISODate,
                    jobberFortsattSomFrilans: YesOrNo.YES,
                    jobberNormaltTimer: { hours: '7', minutes: '30' },
                },
                selvstendig: { harHattInntektSomSN: YesOrNo.NO },
                harOpptjeningUtland: YesOrNo.NO,
                harUtenlandskNæring: YesOrNo.NO,
            },
            periode,
        );

        expect(result?.arbeidsgivere?.['1'].jobberNormaltTimer).toBe('PT37H30M');
        expect(result?.frilans).toMatchObject({ jobberNormaltTimer: 'PT7H30M' });
    });

    it('krever gyldig startdato før normalarbeidstid for pågående frilans vises', () => {
        expect(
            erFrilanserISøknadsperiode(
                periode,
                {
                    harHattInntektSomFrilanser: YesOrNo.YES,
                    jobberFortsattSomFrilans: YesOrNo.YES,
                },
                [],
            ),
        ).toBe(false);
    });

    it('gjenopptar desimaltimer og pågående utenlandsk næring', () => {
        const values = toArbeidssituasjonFormValues({
            arbeidsgivere: {
                arbeidsgiver: {
                    erAnsattISøknadsperiode: true,
                    jobberNormaltTimer: createISODuration('PT7H30M'),
                    arbeidsgiver: {
                        id: 'arbeidsgiver',
                        type: ArbeidsgiverType.ORGANISASJON,
                        navn: 'Arbeidsgiver',
                    },
                },
            },
            frilans: {
                type: 'pågående',
                startdato: '2026-01-01' as ISODate,
                jobberNormaltTimer: createISODuration('PT7H30M'),
            },
            selvstendig: { type: 'erIkkeSN' },
            opptjeningUtland: { type: 'harIkkeOpptjeningUtland' },
            utenlandskNæring: {
                type: 'harUtenlandskNæring',
                utenlandskNæring: [
                    {
                        id: 'næring',
                        navnPåVirksomheten: 'Næringen',
                        næringstype: UtenlandskNæringstype.ANNEN,
                        land: 'SWE',
                        fraOgMed: '2025-01-01' as ISODate,
                        erPågående: true,
                    },
                ],
            },
        });

        expect(values.ansatt_arbeidsforhold?.[0].jobberNormaltTimer).toEqual({ hours: '7', minutes: '30' });
        expect(values.frilans?.jobberNormaltTimer).toEqual({ hours: '7', minutes: '30' });
        expect(values.utenlandskNæring?.[0].erPågående).toBe(true);
        expect(values.utenlandskNæring?.[0].tilOgMed).toBeUndefined();
    });
});
