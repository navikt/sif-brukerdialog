import { YesOrNo } from '@sif/rhf';
import {
    Næringstype,
    OpptjeningAktivitet,
    UtenlandskNæringstype,
    UtenlandsoppholdÅrsak,
} from '@sif/soknad-forms';
import { createISODate, createISODuration } from '@sif/utils';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { storySøknadsdata, withSøknadStepStory } from '../../storybook/SøknadStepStory';
import type { Søknadsdata } from '../types/Soknadsdata';
import { SøknadStepId } from '../types/SoknadStepId';
import { OppsummeringSteg } from './OppsummeringSteg';

const meta: Meta<typeof OppsummeringSteg> = {
    title: 'Steg/Oppsummering',
    component: OppsummeringSteg,
};

export default meta;

type Story = StoryObj<typeof OppsummeringSteg>;

export const MinimaltUtfylt: Story = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.OPPSUMMERING)],
};

const altUtfyltSøknadsdata = {
    ...storySøknadsdata,
    [SøknadStepId.SOKNADSPERIODE]: {
        fraOgMed: createISODate('2026-12-01'),
        tilOgMed: createISODate('2026-12-31'),
        utenlandsoppholdIPerioden: {
            skalOppholdeSegIUtlandetIPerioden: true,
            opphold: [
                {
                    id: 'eøs',
                    type: 'innenfor_eøs',
                    erUtenforEØS: false,
                    erSammenMedBarnet: true,
                    landkode: 'SWE',
                    fom: createISODate('2026-12-02'),
                    tom: createISODate('2026-12-04'),
                },
                {
                    id: 'utenfor-eøs',
                    type: 'utenfor_eøs',
                    erUtenforEØS: true,
                    erSammenMedBarnet: true,
                    landkode: 'USA',
                    fom: createISODate('2026-12-14'),
                    tom: createISODate('2026-12-18'),
                    erBarnetInnlagt: true,
                    barnInnlagtPerioder: [
                        {
                            id: 'innlagt',
                            fom: createISODate('2026-12-15'),
                            tom: createISODate('2026-12-16'),
                        },
                    ],
                    årsak: UtenlandsoppholdÅrsak.INNLAGT_DEKKET_NORGE,
                },
            ],
        },
        ferieuttakIPerioden: {
            skalTaUtFerieIPerioden: true,
            ferieuttak: [
                {
                    id: 'ferie',
                    from: createISODate('2026-12-21'),
                    to: createISODate('2026-12-23'),
                },
            ],
        },
    },
    [SøknadStepId.ARBEIDSSITUASJON]: {
        arbeidsgivere: storySøknadsdata[SøknadStepId.ARBEIDSSITUASJON]!.arbeidsgivere,
        frilans: {
            harInntektSomFrilanser: true,
            type: 'FRILANS_HONORAR',
            misterHonorar: true,
            startetFørSisteTreHeleMåneder: false,
            startdato: createISODate('2026-10-01'),
            jobberFortsattSomFrilans: false,
            sluttdato: createISODate('2026-12-20'),
            timerPerUke: createISODuration('PT10H0M'),
        },
        selvstendig: {
            harInntektSomSelvstendig: true,
            harFlereVirksomheter: true,
            timerPerUke: createISODuration('PT7H30M'),
            virksomhet: {
                id: 'virksomhet',
                næringstype: Næringstype.FISKE,
                fiskerErPåBladB: YesOrNo.YES,
                fom: createISODate('2020-01-01'),
                erPågående: true,
                næringsinntekt: 500000,
                navnPåVirksomheten: 'Fisk AS',
                registrertINorge: YesOrNo.NO,
                registrertILand: 'DNK',
                harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene: YesOrNo.YES,
                blittYrkesaktivDato: createISODate('2021-01-01'),
                hattVarigEndringAvNæringsinntektSiste4Kalenderår: YesOrNo.YES,
                varigEndringINæringsinntekt_dato: createISODate('2025-01-01'),
                varigEndringINæringsinntekt_inntektEtterEndring: 600000,
                varigEndringINæringsinntekt_forklaring: 'Større båt',
                harRegnskapsfører: YesOrNo.YES,
                regnskapsfører_navn: 'Regnskap AS',
                regnskapsfører_telefon: '12345678',
            },
        },
        omsorgsstønad: {
            mottarOmsorgsstønad: true,
            mottarHelePerioden: true,
            antallTimerIUken: createISODuration('PT10H0M'),
        },
        fosterhjemsgodtgjørelse: {
            mottarFosterhjemsgodtgjørelse: true,
            erFrikjøptFraJobb: true,
            frikjøptBeskrivelse: 'Frikjøpt fra arbeid hele perioden.',
        },
        harOpptjeningIUtlandet: true,
        opptjeningIUtlandet: [
            {
                id: 'opptjening',
                fom: createISODate('2026-09-01'),
                tom: createISODate('2026-10-15'),
                landkode: 'DEU',
                opptjeningType: OpptjeningAktivitet.ARBEIDSTAKER,
                navn: 'Arbeidsgiver GmbH',
            },
            {
                id: 'frilansopptjening',
                fom: createISODate('2026-10-16'),
                tom: createISODate('2026-11-30'),
                landkode: 'DNK',
                opptjeningType: OpptjeningAktivitet.FRILANSER,
                navn: 'Nordisk Design ApS',
            },
        ],
        harUtenlandskNæring: true,
        utenlandskNæring: [
            {
                id: 'utenlandsk-næring',
                næringstype: UtenlandskNæringstype.DAGMAMMA,
                navnPåVirksomheten: 'Dagmamma AB',
                identifikasjonsnummer: '556677',
                land: 'SWE',
                fraOgMed: createISODate('2025-01-01'),
                erPågående: true,
            },
            {
                id: 'avsluttet-utenlandsk-næring',
                næringstype: UtenlandskNæringstype.ANNEN,
                navnPåVirksomheten: 'Fjord Design GmbH',
                land: 'DEU',
                fraOgMed: createISODate('2023-03-01'),
                tilOgMed: createISODate('2024-10-31'),
            },
        ],
        harVærtEllerErVernepliktig: true,
    },
    [SøknadStepId.ARBEIDSTID]: {
        arbeidsgivere: [
            {
                arbeidsgiverId: 'story-arbeidsgiver',
                arbeidIPeriode: {
                    type: 'ARBEIDER_REDUSERT',
                    redusertArbeid: {
                        type: 'ULIKE_UKER_TIMER',
                        arbeidsuker: [
                            {
                                fraOgMed: createISODate('2026-12-01'),
                                tilOgMed: createISODate('2026-12-06'),
                                timer: createISODuration('PT20H0M'),
                            },
                        ],
                    },
                },
            },
        ],
        frilans: {
            type: 'ARBEIDER_REDUSERT',
            redusertArbeid: {
                type: 'TIMER_I_SNITT_PER_UKE',
                timerISnittPerUke: createISODuration('PT5H0M'),
            },
        },
        selvstendig: {
            type: 'ARBEIDER_REDUSERT',
            redusertArbeid: {
                type: 'TIMER_I_SNITT_PER_UKE',
                timerISnittPerUke: createISODuration('PT2H30M'),
            },
        },
    },
    [SøknadStepId.OMSORGSTILBUD]: {
        svarFortid: 'JA',
        svarFremtid: 'JA',
        erLiktHverUke: true,
        fasteDager: {
            monday: { hours: '2', minutes: '0' },
            friday: { hours: '1', minutes: '30' },
        },
    },
    [SøknadStepId.NATTEVÅK_OG_BEREDSKAP]: {
        nattevåk: { harNattevåk: true, tilleggsinformasjon: 'Våken hver natt.' },
        beredskap: { beredskap: true, tilleggsinformasjon: 'Må være i nærheten.' },
    },
    [SøknadStepId.MEDLEMSKAP]: {
        harBoddIUtlandetSiste12Mnd: true,
        utenlandsoppholdSiste12Mnd: [
            {
                id: 'siste',
                periode: {
                    from: createISODate('2026-01-01'),
                    to: createISODate('2026-02-01'),
                },
                landkode: 'ESP',
                landnavn: 'Spania',
            },
        ],
        skalBoIUtlandetNeste12Mnd: true,
        utenlandsoppholdNeste12Mnd: [
            {
                id: 'neste',
                periode: {
                    from: createISODate('2027-03-01'),
                    to: createISODate('2027-04-01'),
                },
                landkode: 'ITA',
                landnavn: 'Italia',
            },
        ],
    },
} satisfies Søknadsdata;

export const AltUtfylt: Story = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.OPPSUMMERING, {
                søknadsdata: altUtfyltSøknadsdata,
            }),
    ],
};

const treMånederMedVarierendeOmsorgstilbud = {
    ...storySøknadsdata,
    [SøknadStepId.SOKNADSPERIODE]: {
        ...storySøknadsdata[SøknadStepId.SOKNADSPERIODE]!,
        fraOgMed: createISODate('2026-10-01'),
        tilOgMed: createISODate('2026-12-31'),
    },
    [SøknadStepId.ARBEIDSTID]: {
        arbeidsgivere: [
            {
                arbeidsgiverId: 'story-arbeidsgiver',
                arbeidIPeriode: {
                    type: 'ARBEIDER_REDUSERT',
                    redusertArbeid: {
                        type: 'TIMER_I_SNITT_PER_UKE',
                        timerISnittPerUke: createISODuration('PT20H0M'),
                    },
                },
            },
        ],
    },
    [SøknadStepId.OMSORGSTILBUD]: {
        svarFortid: 'JA',
        svarFremtid: 'JA',
        erLiktHverUke: false,
        enkeltdager: {
            [createISODate('2026-10-02')]: { hours: '3', minutes: '0' },
            [createISODate('2026-10-07')]: { hours: '1', minutes: '30' },
            [createISODate('2026-10-16')]: { hours: '4', minutes: '0' },
            [createISODate('2026-10-27')]: { hours: '2', minutes: '15' },
            [createISODate('2026-11-03')]: { hours: '2', minutes: '0' },
            [createISODate('2026-11-11')]: { hours: '5', minutes: '0' },
            [createISODate('2026-11-19')]: { hours: '1', minutes: '0' },
            [createISODate('2026-11-26')]: { hours: '3', minutes: '30' },
            [createISODate('2026-12-04')]: { hours: '1', minutes: '30' },
            [createISODate('2026-12-10')]: { hours: '4', minutes: '0' },
            [createISODate('2026-12-18')]: { hours: '2', minutes: '30' },
            [createISODate('2026-12-29')]: { hours: '3', minutes: '0' },
        },
    },
} satisfies Søknadsdata;

export const TreMånederVarierendeOmsorgstilbudFastArbeid: Story = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.OPPSUMMERING, {
                søknadsdata: treMånederMedVarierendeOmsorgstilbud,
            }),
    ],
};
