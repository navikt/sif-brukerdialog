import { YesOrNo } from '@sif/rhf';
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
            opptjeningUtland: [{ id: 'utland' } as never],
            harUtenlandskNæring: YesOrNo.NO,
            utenlandskNæring: [{ id: 'næring' } as never],
        };

        const result = cleanupArbeidssituasjonFormValues(values, periode);

        expect(result.frilans).toEqual({ harHattInntektSomFrilanser: YesOrNo.NO });
        expect(result.selvstendig).toEqual({ harHattInntektSomSN: YesOrNo.NO });
        expect(result.opptjeningUtland).toEqual([]);
        expect(result.utenlandskNæring).toEqual([]);
    });

    it('viser verneplikt først når alle arbeidssvar utelukker lønnsarbeid', () => {
        const values: ArbeidssituasjonFormValues = {
            ansatt_arbeidsforhold: [],
            frilans: { harHattInntektSomFrilanser: YesOrNo.NO },
            selvstendig: { harHattInntektSomSN: YesOrNo.NO },
        };

        expect(skalViseVerneplikt(values, periode)).toBe(true);
        expect(skalViseVerneplikt({ ...values, frilans: { harHattInntektSomFrilanser: undefined } }, periode)).toBe(
            false,
        );
        expect(
            skalViseVerneplikt(
                {
                    ...values,
                    frilans: {},
                    frilansoppdrag: [
                        {
                            id: 'oppdrag',
                            type: ArbeidsgiverType.FRILANSOPPDRAG,
                            navn: 'Oppdrag',
                        },
                    ],
                },
                periode,
            ),
        ).toBe(false);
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
