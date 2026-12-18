import type { ArbeidssituasjonSøknadsdata } from '@app/types/ArbeidssituasjonSoknadsdata';
import type { SøknadsperiodeSøknadsdata } from '@app/types/SøknadsperiodeSoknadsdata';
import { arbeidssituasjonToSoknadDTO } from '@app/utils/arbeidssituasjonToSoknadDTO';
import { YesOrNo } from '@sif/rhf';
import { createISODate, createISODuration } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import {
    cleanupArbeidstidFormValues,
    getArbeidstidAktiviteter,
    getArbeidstidAktiviteterFraFormValues,
    toArbeidstidSøknadsdata,
} from '../arbeidstidStegUtils';
import { ArbeiderIPeriodenSvar } from '../types';

const søknadsperiode: SøknadsperiodeSøknadsdata = {
    fraOgMed: createISODate('2026-06-01'),
    tilOgMed: createISODate('2026-06-28'),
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
            timerPerUke: createISODuration('PT30H0M'),
            ansettelsesperioder: [{ ansattFom: createISODate('2026-01-01') }],
        },
    ],
    frilans: {
        harInntektSomFrilanser: true,
        type: 'HONORAR',
        misterHonorar: false,
        timerPerUke: createISODuration('PT5H0M'),
    },
    selvstendig: {
        harInntektSomSelvstendig: true,
        timerPerUke: createISODuration('PT20H0M'),
        virksomhet: {
            fom: createISODate('2026-06-10'),
        } as NonNullable<ArbeidssituasjonSøknadsdata['selvstendig']['virksomhet']>,
    },
    omsorgsstønad: { mottarOmsorgsstønad: false },
    fosterhjemsgodtgjørelse: { mottarFosterhjemsgodtgjørelse: false },
    opptjeningIUtlandet: [],
    utenlandskNæring: [],
};

describe('arbeidstidStegUtils', () => {
    it('inkluderer arbeid som overlapper perioden, men ikke honorar uten tap', () => {
        const aktiviteter = getArbeidstidAktiviteter(arbeidssituasjon, søknadsperiode);

        expect(aktiviteter.map(({ type }) => type)).toEqual(['ANSATT', 'SELVSTENDIG']);
        expect(aktiviteter.find(({ type }) => type === 'SELVSTENDIG')?.periode.fraOgMed).toBe('2026-06-10');
    });

    it('spør ikke om arbeidstid for avsluttede forhold, selv med tidligere periodesvar', () => {
        const ikkeAnsatt = {
            id: 'avsluttet',
            navn: 'Avsluttet',
            organisasjonsnummer: '456',
            erAnsatt: false,
            timerPerUke: createISODuration('PT20H0M'),
        };
        const aktiviteterFor = (sluttetFørSøknadsperiode?: boolean) => {
            const forhold = { ...ikkeAnsatt, sluttetFørSøknadsperiode };
            return getArbeidstidAktiviteter(
                { ...arbeidssituasjon, arbeidsgivere: [forhold] },
                søknadsperiode,
            ).filter(({ type }) => type === 'ANSATT');
        };

        expect(aktiviteterFor(undefined)).toHaveLength(0);
        expect(aktiviteterFor(true)).toHaveLength(0);
        expect(aktiviteterFor(false)).toHaveLength(0);
    });

    it('rydder bort arbeidsuker som ikke lenger ligger i perioden', () => {
        const aktivitet = getArbeidstidAktiviteter(arbeidssituasjon, søknadsperiode)[0];
        const values = cleanupArbeidstidFormValues(
            {
                ansatt_arbeidsforhold: [
                    {
                        arbeidsgiverId: '123',
                        arbeidIPeriode: {
                            arbeiderIPerioden: ArbeiderIPeriodenSvar.redusert,
                            erLiktHverUke: YesOrNo.NO,
                            arbeidsuker: {
                                '2026-05-25/2026-05-31': { snittTimerPerUke: { hours: '10', minutes: '0' } },
                                '2026-06-01/2026-06-07': { snittTimerPerUke: { hours: '12', minutes: '0' } },
                            },
                        },
                    },
                ],
            },
            [aktivitet],
        );

        expect(values.ansatt_arbeidsforhold?.[0].arbeidIPeriode?.arbeidsuker).toEqual({
            '2026-06-01/2026-06-07': { snittTimerPerUke: { hours: '12', minutes: '0' } },
        });
    });

    it('mapper lik og varierende arbeidstid likt i steget og i konsistenssjekken', () => {
        const aktiviteter = getArbeidstidAktiviteter(arbeidssituasjon, søknadsperiode);
        const values = cleanupArbeidstidFormValues(
            {
                ansatt_arbeidsforhold: [
                    {
                        arbeidsgiverId: '123',
                        arbeidIPeriode: {
                            arbeiderIPerioden: ArbeiderIPeriodenSvar.redusert,
                            erLiktHverUke: YesOrNo.YES,
                            snittTimerPerUke: { hours: '15', minutes: '0' },
                        },
                    },
                ],
                selvstendig: {
                    arbeidIPeriode: {
                        arbeiderIPerioden: ArbeiderIPeriodenSvar.redusert,
                        erLiktHverUke: YesOrNo.NO,
                        arbeidsuker: {
                            '2026-06-10/2026-06-14': { snittTimerPerUke: { hours: '2', minutes: '30' } },
                            '2026-06-15/2026-06-21': { snittTimerPerUke: { hours: '4', minutes: '0' } },
                            '2026-06-22/2026-06-28': { snittTimerPerUke: { hours: '0', minutes: '0' } },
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
            redusertArbeid: {
                type: 'TIMER_I_SNITT_PER_UKE',
                timerISnittPerUke: createISODuration('PT15H0M'),
            },
        });
        expect(data?.selvstendig).toMatchObject({
            type: 'ARBEIDER_REDUSERT',
            redusertArbeid: { type: 'ULIKE_UKER_TIMER' },
        });
    });

    it('mapper normalarbeidstid og arbeid i perioden til ISO-varigheter', () => {
        const dto = arbeidssituasjonToSoknadDTO(arbeidssituasjon, 'nb', søknadsperiode.fraOgMed, {
            arbeidsgivere: [
                {
                    arbeidsgiverId: '123',
                    arbeidIPeriode: {
                        type: 'ARBEIDER_REDUSERT',
                        redusertArbeid: {
                            type: 'ULIKE_UKER_TIMER',
                            arbeidsuker: [
                                {
                                    fraOgMed: createISODate('2026-06-01'),
                                    tilOgMed: createISODate('2026-06-07'),
                                    timer: createISODuration('PT7H30M'),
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
