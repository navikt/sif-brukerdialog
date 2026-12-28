import {
    ingenBarnProfil,
    standardProfilMedArbeidsgiver,
    standardProfilMedArbeidsgiverOgFrilansoppdrag,
} from '@sif/api/mock-data';
import { YesOrNo } from '@sif/rhf';
import { Næringstype } from '@sif/soknad-forms';

import { MELLOMLAGRING_VERSJON } from '../../src/app/setup/constants';
import { SøknadStepId } from '../../src/app/types/SoknadStepId';
import { ScenarioData, ScenarioType } from './types';

const ferdigUtfyltMellomlagring: Record<string, unknown> = {
    versjon: MELLOMLAGRING_VERSJON,
    resumeStepId: SøknadStepId.OPPSUMMERING,
    søknadsdata: {
        harForståttRettigheterOgPlikter: true,
        [SøknadStepId.OPPLYSNINGER_OM_BARNET]: {
            type: 'registrertBarn',
            registrertBarn: standardProfilMedArbeidsgiver.barn.barn[0],
        },
        [SøknadStepId.SOKNADSPERIODE]: {
            fraOgMed: '2026-06-01',
            tilOgMed: '2026-06-10',
            utenlandsoppholdIPerioden: {
                skalOppholdeSegIUtlandetIPerioden: false,
                opphold: [],
            },
            ferieuttakIPerioden: {
                skalTaUtFerieIPerioden: false,
                ferieuttak: [],
            },
        },
        [SøknadStepId.ARBEIDSSITUASJON]: {
            arbeidsgivere: [
                {
                    id: '123456789',
                    navn: 'SNILL TORPEDO',
                    organisasjonsnummer: '123456789',
                    erAnsatt: true,
                    timerPerUke: 'PT37H30M',
                    ansettelsesperioder: [{ ansattFom: '2020-01-01' }],
                },
            ],
            frilans: { harInntektSomFrilanser: false },
            selvstendig: {
                harInntektSomSelvstendig: true,
                harFlereVirksomheter: false,
                timerPerUke: 'PT20H',
                virksomhet: {
                    id: 'selvstendig-virksomhet',
                    næringstype: Næringstype.ANNEN,
                    fom: '2020-01-01',
                    erPågående: true,
                    navnPåVirksomheten: 'Scenario Design',
                    organisasjonsnummer: '896929119',
                    registrertINorge: YesOrNo.YES,
                    hattVarigEndringAvNæringsinntektSiste4Kalenderår: YesOrNo.NO,
                    harRegnskapsfører: YesOrNo.NO,
                },
            },
            omsorgsstønad: { mottarOmsorgsstønad: false },
            fosterhjemsgodtgjørelse: { mottarFosterhjemsgodtgjørelse: false },
            harOpptjeningIUtlandet: false,
            opptjeningIUtlandet: [],
            harUtenlandskNæring: false,
            utenlandskNæring: [],
            harVærtEllerErVernepliktig: false,
        },
        [SøknadStepId.ARBEIDSTID]: {
            arbeidsgivere: [
                {
                    arbeidsgiverId: '123456789',
                    arbeidIPeriode: { type: 'ARBEIDER_IKKE' },
                },
            ],
            selvstendig: { type: 'ARBEIDER_IKKE' },
        },
        [SøknadStepId.OMSORGSTILBUD]: {
            svarFortid: 'JA',
            erLiktHverUke: true,
            fasteDager: {
                monday: { hours: '2', minutes: '0' },
            },
            enkeltdager: {},
        },
        [SøknadStepId.NATTEVÅK_OG_BEREDSKAP]: {
            nattevåk: { harNattevåk: false },
            beredskap: { beredskap: false },
        },
        [SøknadStepId.MEDLEMSKAP]: {
            harBoddIUtlandetSiste12Mnd: false,
            utenlandsoppholdSiste12Mnd: [],
            skalBoIUtlandetNeste12Mnd: false,
            utenlandsoppholdNeste12Mnd: [],
        },
        [SøknadStepId.LEGEERKLÆRING]: {
            vedlegg: [],
        },
    },
    grunnlagHash: '74d20775e6596f8bf0f0c272c297cbceba5599b94a4a2879ad83834505d604b0',
};

const scenarioData: Record<ScenarioType, ScenarioData> = {
    [ScenarioType.default]: {
        ...standardProfilMedArbeidsgiver,
        mellomlagring: undefined,
    },
    [ScenarioType.defaultMedFrilansoppdrag]: {
        ...standardProfilMedArbeidsgiverOgFrilansoppdrag,
        mellomlagring: undefined,
    },
    [ScenarioType.ferdigUtfylt]: {
        ...standardProfilMedArbeidsgiver,
        mellomlagring: ferdigUtfyltMellomlagring,
    },
    [ScenarioType.ingenRegistrerteBarn]: {
        ...ingenBarnProfil,
        mellomlagring: undefined,
    },
    [ScenarioType.innsendingFeilerFørsteGang]: {
        ...standardProfilMedArbeidsgiver,
        mellomlagring: undefined,
        feilVedFørsteInnsending: true,
    },
    [ScenarioType.vedleggEksistererIkke]: {
        ...standardProfilMedArbeidsgiver,
        mellomlagring: undefined,
        vedleggEksistererIkke: true,
    },
    [ScenarioType.arbeidsgivereFeiler]: {
        ...standardProfilMedArbeidsgiver,
        mellomlagring: undefined,
        feilVedHentingAvArbeidsgivere: true,
    },
};

export const getScenarioMockData = (scenario: ScenarioType): ScenarioData => structuredClone(scenarioData[scenario]);
