import { OpplæringspengerApp } from '@sif/app-register';
import { getRequiredEnv } from '@sif/env';
import { ScenarioSelectorHeader, type ScenarioSelectorHeaderGroup } from '@sif/soknad-ui';

import { ScenarioType } from '../../mock/scenarios/types';
import { store } from '../../mock/state/store';

const scenarioGroups: Array<ScenarioSelectorHeaderGroup<ScenarioType>> = [
    {
        label: 'Søkersituasjon',
        options: [
            {
                value: ScenarioType.default,
                label: 'Med registrert barn',
            },
            {
                value: ScenarioType.ingenRegistrerteBarn,
                label: 'Uten registrerte barn',
            },
            {
                value: ScenarioType.frilansoppdrag,
                label: 'Arbeidsgiver med frilansoppdrag',
            },
            {
                value: ScenarioType.ingenArbeidsgiver,
                label: 'Uten arbeidsgiver',
            },
            {
                value: ScenarioType.arbeidsgivereFeiler,
                label: 'Henting av arbeidsforhold feiler',
            },
            {
                value: ScenarioType.initialDataFeiler,
                label: 'Feil under oppstarten',
            },
            {
                value: ScenarioType.v1Utkast,
                label: 'Gammelt v1-utkast',
            },
            {
                value: ScenarioType.vedleggMangler,
                label: 'Vedlegg mangler',
            },
        ],
    },
];

export const ScenarioHeader = () => {
    const setScenario = (scenario: ScenarioType) => {
        store.setScenario(scenario);
        if (__IS_GITHUB_PAGES__) {
            globalThis.location.assign(`${import.meta.env.BASE_URL}#/`);
            globalThis.location.reload();
        } else {
            globalThis.location.assign(`${getRequiredEnv('PUBLIC_PATH')}/`);
        }
    };

    return (
        <ScenarioSelectorHeader
            isGitHubPages={__IS_GITHUB_PAGES__}
            appTitle={OpplæringspengerApp.tittel.nb}
            groups={scenarioGroups}
            activeScenario={store.getScenario()}
            onSelectScenario={setScenario}
        />
    );
};
