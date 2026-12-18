import '@navikt/ds-css';
import './app.css';

import { OpplæringspengerApp } from '@sif/app-register';
import { SøknadAppProvider, SøknadInitialDataLoader } from '@sif/soknad-app';
import { UxSignalsLoaderProvider } from '@sif/surveys';

import { initApiClients } from './app/api/initApiClients';
import AppRouter from './app/AppRouter';
import { AppContextProvider } from './app/context/AppContext';
import { applicationIntlMessages, useAppIntl } from './app/i18n';
import { getLenker } from './app/lenker';
import { getAppEnv } from './app/setup/appEnv';
import { Søknad } from './app/Soknad';
import { useInitialData } from './useInitialData';

const SøknadDataWrapper = () => {
    const result = useInitialData();
    const { locale, text } = useAppIntl();

    return (
        <SøknadInitialDataLoader
            applicationTitle={text('application.title')}
            result={result}
            veiledningForSøkereUnder18År={{
                variant: 'papirsøknad',
                papirsøknadUrl: getLenker(locale).papirskjema,
            }}>
            {(data) => (
                <AppContextProvider value={data}>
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
            applicationKey={OpplæringspengerApp.key}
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
            <UxSignalsLoaderProvider>
                <AppRouter>
                    <SøknadDataWrapper />
                </AppRouter>
            </UxSignalsLoaderProvider>
        </SøknadAppProvider>
    );
};
