import '@navikt/ds-css';
import './app.css';

import { SøknadAppProvider, SøknadInitialDataLoader } from '@sif/soknad-app';
import { BrowserRouter } from 'react-router-dom';

import { initApiClients } from './app/api/initApiClients';
import { AppContextProvider } from './app/context/AppContext';
import { applicationIntlMessages, useAppIntl } from './app/i18n';
import { getAppEnv } from './app/setup/appEnv';
import { Søknad } from './app/Soknad';
import { ScenarioHeader } from './demo/ScenarioHeader';
import { useInitialData } from './useInitialData';

const SøknadDataWrapper = () => {
    const result = useInitialData();
    const { text } = useAppIntl();

    return (
        <SøknadInitialDataLoader applicationTitle={text('application.title')} result={result}>
            {(data) => (
                <AppContextProvider value={{ søker: data.søker, barn: data.barn }}>
                    <Søknad />
                </AppContextProvider>
            )}
        </SøknadInitialDataLoader>
    );
};

initApiClients();

export const App = () => {
    const env = getAppEnv();
    if (globalThis.location.pathname === '/') {
        globalThis.location.pathname = env.PUBLIC_PATH;
        return null;
    }

    return (
        <SøknadAppProvider
            applicationKey="sif-demo-app"
            useAnalytics={false}
            intlConfig={{ intlMessages: applicationIntlMessages, useLanguageSelector: true }}>
            <BrowserRouter basename={env.PUBLIC_PATH}>
                {__IS_DEMO__ ? <ScenarioHeader /> : null}
                <SøknadDataWrapper />
            </BrowserRouter>
        </SøknadAppProvider>
    );
};
