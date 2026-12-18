import { ingenBarnProfil, standardProfil } from '@sif/api/mock-data';
import type { ISODate } from '@sif/utils';

import type { ScenarioData } from './types';
import { ScenarioType } from './types';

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

const institusjoner = [
    {
        uuid: '95a3b805-416a-4839-bffe-5c344f79b886',
        navn: 'Ahus (Akershus universitetssykehus)',
        perioder: [{ fom: '2025-01-01', tom: '2027-12-31' }],
    },
    {
        uuid: 'beffc539-1bc6-4756-a357-952eeea96ab3',
        navn: 'Barnas fysioterapisenter i Bergen',
        perioder: [{ fom: '2025-01-01', tom: '2027-12-31' }],
    },
];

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
};

export const getScenarioMockData = (scenario: ScenarioType) => structuredClone(scenarioData[scenario]);
