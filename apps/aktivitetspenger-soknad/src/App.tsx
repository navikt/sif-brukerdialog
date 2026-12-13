import './app.css';

import { AktivitetspengerSoknadApp } from '@sif/app-register';
import { SøknadAppProvider, SøknadInitialDataLoader } from '@sif/soknad-app';
import { SkyraHandler, SkyraSlug, SkyraTestPage } from '@sif/surveys';
import { TilgjengeligSøknadType } from '@sif/ung-brukerdialog-api';

import { initApiClients } from './app/api/initApiClients';
import AppRouter from './app/AppRouter';
import { AppContextProvider } from './app/context/AppContext';
import { applicationIntlMessages, useAppIntl } from './app/i18n';
import { IkkeÅpenPage } from './app/pages/ikke-apen/IkkeApenPage';
import { KanIkkeSøkePage } from './app/pages/kan-ikke-soke/KanIkkeSøke';
import { getAppEnv } from './app/setup/appEnv';
import { Søknad } from './app/Soknad';
import { useInitialData } from './useInitialData';

initApiClients();

const SøknadDataWrapper = ({ åpnerDato }: { åpnerDato: string }) => {
    const result = useInitialData();
    const { text } = useAppIntl();

    return (
        <SøknadInitialDataLoader applicationTitle={text('application.title')} result={result}>
            {(data) => {
                // ISODate (YYYY-MM-DD) kan sammenlignes som streng
                if (data.dagensDato < åpnerDato) {
                    return <IkkeÅpenPage />;
                }
                if (data.tilgjengeligSøknad.type === TilgjengeligSøknadType.INGEN) {
                    return <KanIkkeSøkePage søker={data.søker} tilgjengelig={data.tilgjengeligSøknad} />;
                }
                return (
                    <AppContextProvider
                        value={{
                            søker: data.søker,
                            registrerteBarn: data.barn,
                            kontoInfo: data.kontonummer,
                        }}>
                        <Søknad />
                    </AppContextProvider>
                );
            }}
        </SøknadInitialDataLoader>
    );
};

export const App = () => {
    const env = getAppEnv();
    if (globalThis.location.pathname === '/') {
        globalThis.location.pathname = env.PUBLIC_PATH;
        return null;
    }

    /** Testside for skyra */
    if (globalThis.location.pathname.includes('skyra/test')) {
        return <SkyraTestPage slugs={[SkyraSlug.aktivitetspenger_soknad]} />;
    }

    return (
        <SøknadAppProvider
            applicationKey={AktivitetspengerSoknadApp.key}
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
            <AppRouter>
                <SkyraHandler />
                <SøknadDataWrapper åpnerDato={env.SIF_PUBLIC_APP_LANSERINGSDATO} />
            </AppRouter>
        </SøknadAppProvider>
    );
};
