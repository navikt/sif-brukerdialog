import { YesOrNo } from '@sif/rhf';
import { OpptjeningAktivitet, UtenlandskNæringstype } from '@sif/soknad-forms';
import type { ISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import { ArbeidsgiverType } from '../../../types/Soknadsdata';
import {
    cleanupArbeidssituasjonFormValues,
    erFrilanserISøknadsperiode,
    skalViseVerneplikt,
    toArbeidssituasjonFormValues,
    toArbeidssituasjonSøknadsdata,
} from '../arbeidssituasjonStegUtils';
import type { ArbeidssituasjonFormValues } from '../types';

const periode = { fraOgMed: '2026-10-01', tilOgMed: '2026-10-31' };

describe('arbeidssituasjon mapping', () => {
    it('fjerner betingede relasjoner når svarene endres til nei', () => {
        const values: ArbeidssituasjonFormValues = {
            frilans: {
                harHattInntektSomFrilanser: YesOrNo.NO,
                startdato: '2026-01-01',
                jobberFortsattSomFrilans: YesOrNo.YES,
                jobberNormaltTimer: '37,5',
            },
            selvstendig: {
                harHattInntektSomSN: YesOrNo.NO,
                harFlereVirksomheter: YesOrNo.YES,
                jobberNormaltTimer: '10',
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

    it('bruker landnavn på valgt språk for opptjening og næring i utlandet', () => {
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
            'nn',
        );

        expect(result?.opptjeningUtland).toMatchObject({
            opptjeningUtland: [{ land: { landkode: 'AUT', landnavn: 'Austerrike' } }],
        });
        expect(result?.utenlandskNæring).toMatchObject({
            utenlandskNæring: [{ land: { landkode: 'AUT', landnavn: 'Austerrike' } }],
        });
    });

    it('sender ikke normalarbeidstid for frilans som sluttet før kursperioden', () => {
        const result = toArbeidssituasjonSøknadsdata(
            {
                frilans: {
                    harHattInntektSomFrilanser: YesOrNo.YES,
                    startdato: '2026-01-01',
                    jobberFortsattSomFrilans: YesOrNo.NO,
                    sluttdato: '2026-09-01',
                    jobberNormaltTimer: '37,5',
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
            erFrilanser: true,
            startdato: '2026-01-01',
            jobberFortsattSomFrilans: false,
            sluttdato: '2026-09-01',
        });
    });

    it('lagrer frilansoppdrag i søknadsdata og gjenoppretter dem i skjemaet', () => {
        const frilansoppdrag = [{ id: '1', type: ArbeidsgiverType.FRILANSOPPDRAG, navn: 'Oppdrag' }];
        const result = toArbeidssituasjonSøknadsdata(
            {
                frilans: {
                    harHattInntektSomFrilanser: YesOrNo.YES,
                    startdato: '2026-01-01',
                    jobberFortsattSomFrilans: YesOrNo.YES,
                    jobberNormaltTimer: '10',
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
                    type: 'pågående',
                    erAnsattISøknadsperiode: true,
                    jobberNormaltTimer: 7.5,
                    arbeidsgiver: {
                        id: 'arbeidsgiver',
                        type: ArbeidsgiverType.ORGANISASJON,
                        navn: 'Arbeidsgiver',
                    },
                },
            },
            frilans: {
                type: 'pågående',
                erFrilanser: true,
                startdato: '2026-01-01',
                jobberFortsattSomFrilans: true,
                jobberNormaltTimer: 7.5,
            },
            selvstendig: { type: 'erIkkeSN', erSelvstendigNæringsdrivende: false },
            opptjeningUtland: { type: 'harIkkeOpptjeningUtland' },
            utenlandskNæring: {
                type: 'harUtenlandskNæring',
                utenlandskNæring: [
                    {
                        id: 'næring',
                        navnPåVirksomheten: 'Næringen',
                        næringstype: 'ANNEN',
                        land: { landkode: 'SWE', landnavn: 'Sverige' },
                        fraOgMed: '2025-01-01',
                    },
                ],
            },
        });

        expect(values.ansatt_arbeidsforhold?.[0].jobberNormaltTimer).toBe('7,5');
        expect(values.frilans?.jobberNormaltTimer).toBe('7,5');
        expect(values.utenlandskNæring?.[0]).toMatchObject({
            erPågående: true,
            tilOgMed: undefined,
        });
    });
});
