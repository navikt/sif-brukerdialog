import '@navikt/ds-css';
import './app.css';

import { PleiepengerSyktBarnApp } from '@sif/app-register';
import { SøknadAppProvider, SøknadInitialDataLoader } from '@sif/soknad-app';
import { DemoInfoAlert } from '@sif/soknad-ui';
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
            applicationKey={PleiepengerSyktBarnApp.key}
            useAnalytics={env.SIF_PUBLIC_USE_ANALYTICS === 'true'}
            appStatusConfig={{
                sanityConfig: {
                    projectId: env.SIF_PUBLIC_APPSTATUS_PROJECT_ID,
                    dataset: env.SIF_PUBLIC_APPSTATUS_DATASET,
                },
            }}
            intlConfig={{
                intlMessages: applicationIntlMessages,
                useLanguageSelector: env.SIF_PUBLIC_FEATURE_NYNORSK === 'on',
            }}>
            <BrowserRouter basename={env.PUBLIC_PATH}>
                {__IS_DEMO__ ? (
                    <>
                        <ScenarioHeader />
                        <DemoInfoAlert appTitle={PleiepengerSyktBarnApp.tittel.nb} />
                    </>
                ) : null}
                <SøknadDataWrapper />
            </BrowserRouter>
        </SøknadAppProvider>
    );
};
