import type { ArbeidssituasjonSøknadsdata } from '@app/types/ArbeidssituasjonSoknadsdata';
import type { TidsromSøknadsdata } from '@app/types/TidsromSoknadsdata';
import { arbeidssituasjonToSoknadDTO } from '@app/utils/arbeidssituasjonToSoknadDTO';
import { YesOrNo } from '@sif/rhf';
import { dateToISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import {
    cleanupArbeidstidFormValues,
    getArbeidstidAktiviteter,
    getArbeidstidAktiviteterFraFormValues,
    toArbeidstidSøknadsdata,
} from '../arbeidstidStegUtils';
import { ArbeiderIPeriodenSvar } from '../types';

const tidsrom: TidsromSøknadsdata = {
    fraOgMed: dateToISODate('2026-06-01'),
    tilOgMed: dateToISODate('2026-06-28'),
    utenlandsoppholdIPerioden: { skalOppholdeSegIUtlandetIPerioden: false, opphold: [] },
    ferieuttakIPerioden: { skalTaUtFerieIPerioden: false, ferieuttak: [] },
};

const arbeidssituasjon: ArbeidssituasjonSøknadsdata = {
    arbeidsgivere: [
        {
            id: '123',
            navn: 'Arbeidsgiver',
            organisasjonsnummer: '123',
            erAnsatt: true,
            timerPerUke: 30,
            ansettelsesperioder: [{ ansattFom: dateToISODate('2026-01-01') }],
        },
    ],
    frilans: {
        harInntektSomFrilanser: true,
        type: 'HONORAR',
        misterHonorar: false,
        timerPerUke: 5,
    },
    selvstendig: {
        harInntektSomSelvstendig: true,
        timerPerUke: 20,
        virksomhet: {
            fom: dateToISODate('2026-06-10'),
        } as NonNullable<ArbeidssituasjonSøknadsdata['selvstendig']['virksomhet']>,
    },
    omsorgsstønad: { mottarOmsorgsstønad: false },
    fosterhjemsgodtgjørelse: { mottarFosterhjemsgodtgjørelse: false },
    opptjeningIUtlandet: [],
    utenlandskNæring: [],
};

describe('arbeidstidStegUtils', () => {
    it('inkluderer arbeid som overlapper perioden, men ikke honorar uten tap', () => {
        const aktiviteter = getArbeidstidAktiviteter(arbeidssituasjon, tidsrom);

        expect(aktiviteter.map(({ type }) => type)).toEqual(['ANSATT', 'SELVSTENDIG']);
        expect(aktiviteter.find(({ type }) => type === 'SELVSTENDIG')?.periode.fraOgMed).toBe('2026-06-10');
    });

    it('rydder bort arbeidsuker som ikke lenger ligger i perioden', () => {
        const aktivitet = getArbeidstidAktiviteter(arbeidssituasjon, tidsrom)[0];
        const values = cleanupArbeidstidFormValues(
            {
                ansatt_arbeidsforhold: [
                    {
                        arbeidsgiverId: '123',
                        arbeidIPeriode: {
                            arbeiderIPerioden: ArbeiderIPeriodenSvar.redusert,
                            erLiktHverUke: YesOrNo.NO,
                            arbeidsuker: {
                                '2026-05-25/2026-05-31': { snittTimerPerUke: '10' },
                                '2026-06-01/2026-06-07': { snittTimerPerUke: '12' },
                            },
                        },
                    },
                ],
            },
            [aktivitet],
        );

        expect(values.ansatt_arbeidsforhold?.[0].arbeidIPeriode?.arbeidsuker).toEqual({
            '2026-06-01/2026-06-07': { snittTimerPerUke: '12' },
        });
    });

    it('mapper lik og varierende arbeidstid likt i steget og i konsistenssjekken', () => {
        const aktiviteter = getArbeidstidAktiviteter(arbeidssituasjon, tidsrom);
        const values = cleanupArbeidstidFormValues(
            {
                ansatt_arbeidsforhold: [
                    {
                        arbeidsgiverId: '123',
                        arbeidIPeriode: {
                            arbeiderIPerioden: ArbeiderIPeriodenSvar.redusert,
                            erLiktHverUke: YesOrNo.YES,
                            snittTimerPerUke: '15',
                        },
                    },
                ],
                selvstendig: {
                    arbeidIPeriode: {
                        arbeiderIPerioden: ArbeiderIPeriodenSvar.redusert,
                        erLiktHverUke: YesOrNo.NO,
                        arbeidsuker: {
                            '2026-06-10/2026-06-14': { snittTimerPerUke: '2,5' },
                            '2026-06-15/2026-06-21': { snittTimerPerUke: '4' },
                            '2026-06-22/2026-06-28': { snittTimerPerUke: '0' },
                        },
                    },
                },
            },
            aktiviteter,
        );
        const data = toArbeidstidSøknadsdata(values, aktiviteter);

        expect(toArbeidstidSøknadsdata(values, getArbeidstidAktiviteterFraFormValues(values))).toEqual(data);
        expect(data?.arbeidsgivere[0].arbeidIPeriode).toEqual({
            type: 'ARBEIDER_REDUSERT',
            redusertArbeid: { type: 'TIMER_I_SNITT_PER_UKE', timerISnittPerUke: 15 },
        });
        expect(data?.selvstendig).toMatchObject({
            type: 'ARBEIDER_REDUSERT',
            redusertArbeid: { type: 'ULIKE_UKER_TIMER' },
        });
    });

    it('mapper normalarbeidstid og arbeid i perioden til ISO-varigheter', () => {
        const dto = arbeidssituasjonToSoknadDTO(arbeidssituasjon, 'nb', {
            arbeidsgivere: [
                {
                    arbeidsgiverId: '123',
                    arbeidIPeriode: {
                        type: 'ARBEIDER_REDUSERT',
                        redusertArbeid: {
                            type: 'ULIKE_UKER_TIMER',
                            arbeidsuker: [
                                {
                                    fraOgMed: dateToISODate('2026-06-01'),
                                    tilOgMed: dateToISODate('2026-06-07'),
                                    timer: 7.5,
                                },
                            ],
                        },
                    },
                },
            ],
        });

        expect(dto.arbeidsgivere[0].arbeidsforhold).toEqual({
            normalarbeidstid: { timerPerUkeISnitt: 'PT30H0M' },
            arbeidIPeriode: {
                type: 'ARBEIDER_REDUSERT',
                redusertArbeid: {
                    type: 'ULIKE_UKER_TIMER',
                    arbeidsuker: [
                        {
                            periode: { fraOgMed: '2026-06-01', tilOgMed: '2026-06-07' },
                            timer: 'PT7H30M',
                        },
                    ],
                },
            },
        });
    });
});
