import { describe, expect, it } from 'vitest';

import { skalViseArbeidstid } from '../../steps/arbeidstid/arbeidstidStegUtils';
import { ArbeidsgiverType, type ArbeidssituasjonSøknadsdata, type Søknadsdata } from '../../types/Soknadsdata';
import { SøknadStepId } from '../../types/SoknadStepId';
import { erArbeidstidKomplett, søknadStepOrder } from '../soknadStepConfig';

const ingenArbeid: ArbeidssituasjonSøknadsdata = {
    frilans: { type: 'erIkkeFrilanser', erFrilanser: false },
    selvstendig: { type: 'erIkkeSN', erSelvstendigNæringsdrivende: false },
    opptjeningUtland: { type: 'harIkkeOpptjeningUtland' },
    utenlandskNæring: { type: 'harIkkeUtenlandskNæring' },
};

describe('søknadStepConfig', () => {
    it('beholder v1-rekkefølgen', () => {
        expect(søknadStepOrder).toEqual([
            SøknadStepId.OM_BARNET,
            SøknadStepId.KURS,
            SøknadStepId.ARBEIDSSITUASJON,
            SøknadStepId.ARBEIDSTID,
            SøknadStepId.MEDLEMSKAP,
            SøknadStepId.LEGEERKLÆRING,
            SøknadStepId.OPPSUMMERING,
        ]);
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
                        type: 'pågående',
                        erAnsattISøknadsperiode: true,
                        jobberNormaltTimer: 37.5,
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

    it('viser arbeidstid når avsluttet frilansarbeid overlapper kursstart', () => {
        const søknadsdata: Søknadsdata = {
            [SøknadStepId.KURS]: {
                søknadsperiode: { fraOgMed: '2026-03-01', tilOgMed: '2026-03-10' },
            } as Søknadsdata[typeof SøknadStepId.KURS],
            [SøknadStepId.ARBEIDSSITUASJON]: {
                ...ingenArbeid,
                frilans: {
                    type: 'sluttetISøknadsperiode',
                    erFrilanser: true,
                    startdato: '2025-01-01',
                    sluttdato: '2026-03-02',
                    jobberFortsattSomFrilans: false,
                    jobberNormaltTimer: 20,
                },
            },
        };
        expect(skalViseArbeidstid(søknadsdata)).toBe(true);
    });

    it('skjuler arbeidstid når frilans er eneste aktivitet og slutter samme dag som kurset starter', () => {
        const søknadsdata: Søknadsdata = {
            [SøknadStepId.KURS]: {
                søknadsperiode: { fraOgMed: '2026-03-01', tilOgMed: '2026-03-10' },
            } as Søknadsdata[typeof SøknadStepId.KURS],
            [SøknadStepId.ARBEIDSSITUASJON]: {
                ...ingenArbeid,
                frilans: {
                    type: 'sluttetISøknadsperiode',
                    erFrilanser: true,
                    startdato: '2025-01-01',
                    sluttdato: '2026-03-01',
                    jobberFortsattSomFrilans: false,
                    jobberNormaltTimer: 20,
                },
            },
        };
        expect(skalViseArbeidstid(søknadsdata)).toBe(false);
    });

    it('krever arbeidstid for en ny aktiv arbeidsgiver', () => {
        const søknadsdata: Søknadsdata = {
            [SøknadStepId.ARBEIDSSITUASJON]: {
                ...ingenArbeid,
                arbeidsgivere: {
                    nyArbeidsgiver: {
                        type: 'pågående',
                        erAnsattISøknadsperiode: true,
                        jobberNormaltTimer: 37.5,
                        arbeidsgiver: {
                            id: 'nyArbeidsgiver',
                            type: ArbeidsgiverType.ORGANISASJON,
                            navn: 'Ny arbeidsgiver',
                            organisasjonsnummer: '987654321',
                        },
                    },
                },
            },
            [SøknadStepId.ARBEIDSTID]: {
                arbeidsgivere: {},
            },
        };

        expect(erArbeidstidKomplett(søknadsdata)).toBe(false);
    });
});
