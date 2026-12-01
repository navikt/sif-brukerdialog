import { AnalyticsProvider } from '@sif/analytics';
import { AppStatusWrapper, NoticeRenderers, SanityConfig } from '@sif/appstatus-react-ds';
import { ApplicationPage, ApplicationUnavailableContent, DevBranchInfo, LoadingPage } from '@sif/soknad-ui';
import { UxSignalsLoaderProvider } from '@sif/surveys';
import { PropsWithChildren } from 'react';
import { useIntl } from 'react-intl';

import { AppErrorBoundary } from './AppErrorBoundary';
import { AppIntlConfig, AppIntlProvider } from './AppIntlProvider';
import { SifQueryClientProvider } from './SifQueryClientProvider';

export type { SanityConfig };

interface AppStatusConfig {
    sanityConfig: SanityConfig;
    /** Overstyrer standardtekster for forhåndsdefinerte meldinger */
    noticeRenderers?: NoticeRenderers;
}

/** Samme lasteside som resten av oppstarten, med appens `application.title` */
const AppStatusLoadingPage = () => {
    const intl = useIntl();
    return <LoadingPage applicationTitle={intl.formatMessage({ id: 'application.title' })} />;
};

/**
 * Provider-komponent som setter opp standard kontekster for søknadsapplikasjonen med:
 * - analytics (innblikk)
 * - internasjonalisering (i18n)
 * - SifQueryClientProvider (react-query) med feil-logging via @sif/apm
 * - appstatus (sanity)
 * - feilgrensesnitt (error boundary)
 * - UxSignals (laster inn ux signals)
 */
interface SøknadAppProviderProps {
    /** Nøkkel for applikasjonen som brukes til å identifisere appen i
     * ulike kontekster, f.eks. analytics og appstatus */
    applicationKey: string;
    /** Om analytics skal være aktivert. Hvis aktiv wrappes applikasjonen med
     * AnalyticsProvider som setter ioo logging til Navs innblikk  */
    useAnalytics?: boolean;
    /** Konfigurasjon for internasjonalisering (i18n) */
    intlConfig?: AppIntlConfig;
    /** Konfigurasjon for appstatus - sif's sanity løsning for å skru av og på applikasjoner som er ei produksjon */
    appStatusConfig?: AppStatusConfig;
}

export const SøknadAppProvider = ({
    applicationKey,
    useAnalytics,
    intlConfig,
    appStatusConfig,
    children,
}: PropsWithChildren<SøknadAppProviderProps>) => {
    return (
        <AppErrorBoundary>
            <SifQueryClientProvider>
                <AnalyticsProvider applicationKey={applicationKey} isActive={useAnalytics}>
                    <UxSignalsLoaderProvider>
                        <AppIntlProvider config={intlConfig}>
                            {appStatusConfig ? (
                                <AppStatusWrapper
                                    applicationKey={applicationKey}
                                    sanityConfig={appStatusConfig.sanityConfig}
                                    loadingElement={<AppStatusLoadingPage />}
                                    noticeRenderers={appStatusConfig.noticeRenderers}
                                    contentRenderer={() => children}
                                    unavailableContentRenderer={() => (
                                        <ApplicationPage applicationTitle="Tjeneste ikke tilgjengelig" headerLevel="1">
                                            <ApplicationUnavailableContent />
                                        </ApplicationPage>
                                    )}
                                />
                            ) : (
                                <>{children}</>
                            )}
                        </AppIntlProvider>
                    </UxSignalsLoaderProvider>
                </AnalyticsProvider>
            </SifQueryClientProvider>
            <DevBranchInfo />
        </AppErrorBoundary>
    );
};
