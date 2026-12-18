import type { ArbeidssituasjonSøknadsdata } from '@app/types/ArbeidssituasjonSoknadsdata';
import { arbeidssituasjonToSoknadDTO } from '@app/utils/arbeidssituasjonToSoknadDTO';
import { YesOrNo } from '@sif/rhf';
import { createISODate, createISODuration } from '@sif/utils';

import {
    cleanupArbeidssituasjonFormValues,
    skalViseVerneplikt,
    syncArbeidsgivere,
    toArbeidssituasjonFormValues,
    toArbeidssituasjonSøknadsdata,
} from '../arbeidssituasjonStegUtils';
import { ArbeidssituasjonFormValues, Frilanstype } from '../types';

describe('arbeidssituasjon', () => {
    const besvarteArbeidsformer: ArbeidssituasjonFormValues = {
        frilans: { harHattInntektSomFrilanser: YesOrNo.NO },
        selvstendig: { harHattInntektSomSN: YesOrNo.NO },
        omsorgsstønad: { mottarOmsorgsstønad: YesOrNo.NO },
        fosterhjemsgodtgjørelse: { mottarFosterhjemsgodtgjørelse: YesOrNo.NO },
        harOpptjeningUtland: YesOrNo.NO,
        harUtenlandskNæring: YesOrNo.NO,
    };

    it.each([undefined, YesOrNo.YES, YesOrNo.NO])('bevarer periodesvaret %s ved lagring og gjenopptak', (svar) => {
        const startdato = svar === YesOrNo.YES ? createISODate('2026-06-02') : undefined;
        const sluttdato = svar === YesOrNo.YES ? createISODate('2026-06-09') : undefined;
        const values: ArbeidssituasjonFormValues = {
            ...besvarteArbeidsformer,
            omsorgsstønad: {
                mottarOmsorgsstønad: YesOrNo.YES,
                mottarOmsorgsstønadIHelePerioden: YesOrNo.NO,
                starterUndeveis: svar,
                slutterUnderveis: svar,
                startdato,
                sluttdato,
            },
            fosterhjemsgodtgjørelse: {
                mottarFosterhjemsgodtgjørelse: YesOrNo.YES,
                erFrikjøptFraJobb: YesOrNo.NO,
                mottarFosterhjemsgodtgjørelseIHelePerioden: YesOrNo.NO,
                starterUndeveis: svar,
                slutterUnderveis: svar,
                startdato,
                sluttdato,
            },
        };

        const result = toArbeidssituasjonFormValues(toArbeidssituasjonSøknadsdata(values));

        expect(result.omsorgsstønad).toMatchObject({ starterUndeveis: svar, slutterUnderveis: svar });
        expect(result.fosterhjemsgodtgjørelse).toMatchObject({ starterUndeveis: svar, slutterUnderveis: svar });
    });

    it.each([YesOrNo.YES, YesOrNo.NO])('bevarer utlandssvaret %s selv med tomme lister', (svar) => {
        const result = toArbeidssituasjonFormValues(
            toArbeidssituasjonSøknadsdata({
                ...besvarteArbeidsformer,
                harOpptjeningUtland: svar,
                harUtenlandskNæring: svar,
            }),
        );

        expect(result.harOpptjeningUtland).toBe(svar);
        expect(result.harUtenlandskNæring).toBe(svar);
    });

    it('lar skjulte periodespørsmål forbli ubesvart etter lagring og gjenopptak', () => {
        const result = toArbeidssituasjonFormValues(toArbeidssituasjonSøknadsdata(besvarteArbeidsformer));

        expect(result.omsorgsstønad?.starterUndeveis).toBeUndefined();
        expect(result.omsorgsstønad?.slutterUnderveis).toBeUndefined();
        expect(result.fosterhjemsgodtgjørelse?.starterUndeveis).toBeUndefined();
        expect(result.fosterhjemsgodtgjørelse?.slutterUnderveis).toBeUndefined();
    });

    it.each([undefined, YesOrNo.YES, YesOrNo.NO])(
        'ignorerer tidligere periodesvar %s og beholder normalarbeidstid ved lagring og gjenopptak',
        (sluttetFørSøknadsperiode) => {
            const forhold = {
                id: '123',
                navn: 'Arbeidsgiver',
                organisasjonsnummer: '123',
                erAnsatt: YesOrNo.NO,
                sluttetFørSøknadsperiode,
                timerPerUke: { hours: '20', minutes: '0' },
            };
            const data = toArbeidssituasjonSøknadsdata({
                ...besvarteArbeidsformer,
                ansatt_arbeidsforhold: [forhold],
            });
            const result = toArbeidssituasjonFormValues(data);

            expect(data?.arbeidsgivere[0]).not.toHaveProperty('sluttetFørSøknadsperiode');
            expect(result.ansatt_arbeidsforhold?.[0]).not.toHaveProperty('sluttetFørSøknadsperiode');
            expect(result.ansatt_arbeidsforhold?.[0].timerPerUke).toEqual({ hours: '20', minutes: '0' });
        },
    );

    it('synkroniserer arbeidsgivere og beholder svarte verdier', () => {
        const result = syncArbeidsgivere(
            {
                organisasjoner: [{ organisasjonsnummer: '123', navn: 'Ny arbeidsgiver' }],
                frilansoppdrag: [{ type: 'x', navn: 'Oppdrag', organisasjonsnummer: '456' }],
            },
            [
                {
                    id: '123',
                    navn: 'Gammelt navn',
                    organisasjonsnummer: '123',
                    erAnsatt: YesOrNo.YES,
                    timerPerUke: { hours: '30', minutes: '0' },
                },
                {
                    id: '999',
                    navn: 'Fjernet arbeidsgiver',
                    organisasjonsnummer: '999',
                    erAnsatt: YesOrNo.YES,
                },
            ],
        );

        expect(result).toEqual({
            ansatt: [
                {
                    id: '123',
                    navn: 'Ny arbeidsgiver',
                    organisasjonsnummer: '123',
                    erAnsatt: YesOrNo.YES,
                    timerPerUke: { hours: '30', minutes: '0' },
                    ansettelsesperioder: [{ ansattFom: undefined, ansattTom: undefined }],
                },
            ],
            frilansoppdrag: [{ id: '456', navn: 'Oppdrag' }],
        });
    });

    it('samler arbeidsgiverens overlappende og tilstøtende ansettelser, men beholder opphold', () => {
        const periode = (fra: string, til?: string) => ({
            navn: 'Arbeidsgiver',
            organisasjonsnummer: '123',
            ansattFom: createISODate(fra),
            ansattTom: til ? createISODate(til) : undefined,
        });
        const result = syncArbeidsgivere({
            organisasjoner: [
                periode('2026-04-01'),
                periode('2026-01-15', '2026-02-01'),
                periode('2026-02-02', '2026-02-28'),
                periode('2026-01-01', '2026-01-20'),
            ],
        });

        expect(result.ansatt).toHaveLength(1);
        expect(result.ansatt[0].ansettelsesperioder).toEqual([
            { ansattFom: '2026-01-01', ansattTom: '2026-02-28' },
            { ansattFom: '2026-04-01', ansattTom: undefined },
        ]);
    });

    it('fjerner skjulte verdier når bruker velger nei', () => {
        const values: ArbeidssituasjonFormValues = {
            frilans: {
                harHattInntektSomFrilanser: YesOrNo.NO,
                frilanstype: Frilanstype.FRILANS,
                timerPerUke: { hours: '20', minutes: '0' },
            },
            omsorgsstønad: {
                mottarOmsorgsstønad: YesOrNo.NO,
                antallTimer: { hours: '10', minutes: '0' },
            },
            fosterhjemsgodtgjørelse: {
                mottarFosterhjemsgodtgjørelse: YesOrNo.NO,
                frikjøptBeskrivelse: 'Skal bort',
            },
            selvstendig: {
                harHattInntektSomSN: YesOrNo.NO,
                timerPerUke: { hours: '15', minutes: '0' },
            },
        };

        const cleaned = cleanupArbeidssituasjonFormValues(values);

        expect(cleaned.frilans).toEqual({ harHattInntektSomFrilanser: YesOrNo.NO });
        expect(cleaned.omsorgsstønad).toEqual({ mottarOmsorgsstønad: YesOrNo.NO });
        expect(cleaned.fosterhjemsgodtgjørelse).toEqual({
            mottarFosterhjemsgodtgjørelse: YesOrNo.NO,
        });
        expect(cleaned.selvstendig).toEqual({ harHattInntektSomSN: YesOrNo.NO });
    });

    it('fjerner gamle fosterhjemsperioder når mottak eller frikjøp endres', () => {
        const fosterhjem = {
            mottarFosterhjemsgodtgjørelse: YesOrNo.YES,
            erFrikjøptFraJobb: YesOrNo.NO,
            mottarFosterhjemsgodtgjørelseIHelePerioden: YesOrNo.NO,
            starterUndeveis: YesOrNo.YES,
            startdato: createISODate('2026-06-02'),
            slutterUnderveis: YesOrNo.YES,
            sluttdato: createISODate('2026-06-09'),
        };
        expect(
            cleanupArbeidssituasjonFormValues({
                fosterhjemsgodtgjørelse: { ...fosterhjem, mottarFosterhjemsgodtgjørelse: YesOrNo.NO },
            }).fosterhjemsgodtgjørelse,
        ).toEqual({ mottarFosterhjemsgodtgjørelse: YesOrNo.NO });
        expect(
            cleanupArbeidssituasjonFormValues({
                fosterhjemsgodtgjørelse: {
                    ...fosterhjem,
                    erFrikjøptFraJobb: YesOrNo.YES,
                    frikjøptBeskrivelse: 'Frikjøpt',
                },
            }).fosterhjemsgodtgjørelse,
        ).toEqual({
            mottarFosterhjemsgodtgjørelse: YesOrNo.YES,
            erFrikjøptFraJobb: YesOrNo.YES,
            frikjøptBeskrivelse: 'Frikjøpt',
        });
    });

    it('beholder tidligere frilanstimer bare når oppdrag og de to nei-svarene utløser spørsmålet', () => {
        const values: ArbeidssituasjonFormValues = {
            frilansoppdrag: [{ id: 'oppdrag', navn: 'Oppdrag' }],
            frilans: { harHattInntektSomFrilanser: YesOrNo.NO, timerPerUke: { hours: '0', minutes: '0' } },
            omsorgsstønad: { mottarOmsorgsstønad: YesOrNo.NO },
        };
        expect(cleanupArbeidssituasjonFormValues(values, true).frilans?.timerPerUke).toEqual({
            hours: '0',
            minutes: '0',
        });
        expect(cleanupArbeidssituasjonFormValues(values, false).frilans?.timerPerUke).toBeUndefined();
        expect(
            cleanupArbeidssituasjonFormValues({ ...values, frilansoppdrag: [] }, true).frilans?.timerPerUke,
        ).toBeUndefined();
        expect(
            cleanupArbeidssituasjonFormValues(
                {
                    ...values,
                    omsorgsstønad: { mottarOmsorgsstønad: YesOrNo.YES },
                },
                true,
            ).frilans?.timerPerUke,
        ).toBeUndefined();
    });

    it('spør om verneplikt bare når ingen arbeidsforhold gjelder i søknadsperioden', () => {
        const values: ArbeidssituasjonFormValues = {
            frilans: { harHattInntektSomFrilanser: YesOrNo.NO },
            selvstendig: { harHattInntektSomSN: YesOrNo.NO },
            ansatt_arbeidsforhold: [
                { id: '123', navn: 'Arbeidsgiver', organisasjonsnummer: '123', erAnsatt: YesOrNo.NO },
            ],
            harVærtEllerErVernepliktig: YesOrNo.YES,
        };
        expect(skalViseVerneplikt(values)).toBe(false);
        expect(cleanupArbeidssituasjonFormValues(values).harVærtEllerErVernepliktig).toBeUndefined();
        values.ansatt_arbeidsforhold = [];
        expect(skalViseVerneplikt(values)).toBe(true);
    });

    it('mapper arbeidsformer til generert payload', () => {
        const data: ArbeidssituasjonSøknadsdata = {
            arbeidsgivere: [
                {
                    id: '123',
                    navn: 'Arbeidsgiver',
                    organisasjonsnummer: '123',
                    erAnsatt: true,
                    timerPerUke: createISODuration('PT30H0M'),
                },
            ],
            frilans: {
                harInntektSomFrilanser: false,
                timerPerUke: createISODuration('PT5H0M'),
            },
            selvstendig: { harInntektSomSelvstendig: false },
            omsorgsstønad: { mottarOmsorgsstønad: false },
            fosterhjemsgodtgjørelse: { mottarFosterhjemsgodtgjørelse: false },
            opptjeningIUtlandet: [],
            utenlandskNæring: [],
            harVærtEllerErVernepliktig: false,
        };

        expect(arbeidssituasjonToSoknadDTO(data, 'nb', createISODate('2026-06-01'))).toMatchObject({
            arbeidsgivere: [
                {
                    organisasjonsnummer: '123',
                    erAnsatt: true,
                    arbeidsforhold: {
                        normalarbeidstid: { timerPerUkeISnitt: 'PT30H0M' },
                        arbeidIPeriode: { type: 'IKKE_BESVART' },
                    },
                },
            ],
            frilans: {
                harInntektSomFrilanser: false,
                arbeidsforhold: {
                    normalarbeidstid: { timerPerUkeISnitt: 'PT5H0M' },
                },
            },
            omsorgsstønad: { type: 'MOTTAR_IKKE' },
            fosterhjemgodtgjørelse: { type: 'MOTTAR_IKKE' },
        });
    });

    it('returnerer udefinert når et arbeidsformsspørsmål ikke er svart', () => {
        expect(
            toArbeidssituasjonSøknadsdata({
                frilans: {},
                selvstendig: { harHattInntektSomSN: YesOrNo.NO },
                omsorgsstønad: { mottarOmsorgsstønad: YesOrNo.NO },
                fosterhjemsgodtgjørelse: { mottarFosterhjemsgodtgjørelse: YesOrNo.NO },
                harOpptjeningUtland: YesOrNo.NO,
                harUtenlandskNæring: YesOrNo.NO,
            }),
        ).toBeUndefined();
    });

    it('returnerer udefinert når et arbeidsforhold mangler svar på om bruker er ansatt', () => {
        expect(
            toArbeidssituasjonSøknadsdata({
                ansatt_arbeidsforhold: [{ id: '123', navn: 'Arbeidsgiver', organisasjonsnummer: '123' }],
                frilans: { harHattInntektSomFrilanser: YesOrNo.NO },
                selvstendig: { harHattInntektSomSN: YesOrNo.NO },
                omsorgsstønad: { mottarOmsorgsstønad: YesOrNo.NO },
                fosterhjemsgodtgjørelse: { mottarFosterhjemsgodtgjørelse: YesOrNo.NO },
                harOpptjeningUtland: YesOrNo.NO,
                harUtenlandskNæring: YesOrNo.NO,
            }),
        ).toBeUndefined();
    });
});
