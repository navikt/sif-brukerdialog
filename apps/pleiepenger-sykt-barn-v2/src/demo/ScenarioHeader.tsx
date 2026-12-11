import { PleiepengerSyktBarnApp } from '@sif/app-register';
import { getRequiredEnv } from '@sif/env';
import { ScenarioSelectorHeader, type ScenarioSelectorHeaderGroup } from '@sif/soknad-ui';

import { ScenarioType } from '../../mock/scenarios/types';
import { store } from '../../mock/state/store';

const groups: Array<ScenarioSelectorHeaderGroup<ScenarioType>> = [
    {
        label: 'Søkersituasjon',
        options: [
            { value: ScenarioType.default, label: 'Har registrert barn og arbeidsgiver' },
            { value: ScenarioType.defaultMedFrilansoppdrag, label: 'Har registrert barn og frilansoppdrag' },
            { value: ScenarioType.ferdigUtfylt, label: 'Ferdig utfylt søknad på oppsummering' },
            { value: ScenarioType.ingenRegistrerteBarn, label: 'Ingen registrerte barn' },
        ],
    },
];

export const ScenarioHeader = () => {
    const setScenario = (scenario: ScenarioType) => {
        store.setScenario(scenario);
        globalThis.location.assign(getRequiredEnv('PUBLIC_PATH'));
    };

    return (
        <ScenarioSelectorHeader
            appTitle={PleiepengerSyktBarnApp.tittel.nb}
            groups={groups}
            activeScenario={store.getScenario()}
            onSelectScenario={setScenario}
        />
    );
};
