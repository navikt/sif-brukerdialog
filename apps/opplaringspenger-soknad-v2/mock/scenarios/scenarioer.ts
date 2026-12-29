import { ingenBarnProfil, standardProfil } from '@sif/api/mock-data';
import type { ISODate } from '@sif/utils';

import type { ScenarioData } from './types';
import { ScenarioType } from './types';
import { institusjoner } from './institusjoner';

const arbeidsgivere = {
    organisasjoner: [
        {
            navn: 'SNODIG FISKER',
            organisasjonsnummer: '123451234',
            ansattFom: '2019-09-25' as ISODate,
        },
    ],
    privateArbeidsgivere: [],
};

const arbeidsgivereMedFrilansoppdrag = {
    ...arbeidsgivere,
    frilansoppdrag: [
        {
            navn: 'HÅRREISENDE FRISØR',
            organisasjonsnummer: '839942907',
            ansattFom: '2025-09-16' as ISODate,
            type: 'Organisasjon',
        },
    ],
};

const arbeidsgivereIngenArbeid = {
    organisasjoner: [],
    frilansoppdrag: [],
    privateArbeidsgivere: [],
};

const defaultScenarioData: ScenarioData = {
    ...standardProfil,
    arbeidsgivere,
    institusjoner,
};

const scenarioData: Record<ScenarioType, ScenarioData> = {
    [ScenarioType.default]: defaultScenarioData,
    [ScenarioType.ingenRegistrerteBarn]: {
        ...ingenBarnProfil,
        arbeidsgivere,
        institusjoner,
    },
    [ScenarioType.frilansoppdrag]: {
        ...defaultScenarioData,
        arbeidsgivere: arbeidsgivereMedFrilansoppdrag,
    },
    [ScenarioType.ingenArbeidsgiver]: {
        ...defaultScenarioData,
        arbeidsgivere: arbeidsgivereIngenArbeid,
    },
    [ScenarioType.arbeidsgivereFeiler]: {
        ...defaultScenarioData,
        feilVedHentingAvArbeidsgivere: true,
    },
    [ScenarioType.initialDataFeiler]: {
        ...defaultScenarioData,
        initialDataFeiler: true,
    },
    [ScenarioType.v1Utkast]: {
        ...defaultScenarioData,
        mellomlagring: {
            versjon: '1.0.0',
            søknadsdata: {
                velkommen: { harForståttRettigheterOgPlikter: true },
                omBarnet: { type: 'annetBarn' },
            },
        },
    },
    [ScenarioType.vedleggMangler]: {
        ...defaultScenarioData,
        vedleggMangler: true,
    },
    [ScenarioType.vedleggskontrollFeiler]: {
        ...defaultScenarioData,
        // Første kall og det automatiske forsøket feiler, slik at brukeren må prøve igjen.
        gjenståendeFeilIVedleggskontroll: 2,
    },
};

export const getScenarioMockData = (scenario: ScenarioType) => structuredClone(scenarioData[scenario]);
