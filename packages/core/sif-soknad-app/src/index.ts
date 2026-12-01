// Analytics
export { AnalyticsProvider, ApplikasjonHendelse, CustomAnalyticsEvents, useAnalyticsInstance } from '@sif/analytics';

// Komponenter
export { AppErrorBoundary } from './components/AppErrorBoundary';
export type { AppIntlConfig, IntlMessageObjectFormat } from './components/AppIntlProvider';
export { AppIntlProvider } from './components/AppIntlProvider';
export { SifQueryClientProvider } from './components/SifQueryClientProvider';
export type { SanityConfig } from './components/SøknadAppProvider';
export { SøknadAppProvider } from './components/SøknadAppProvider';
export { SøknadInitialDataLoader } from './components/SøknadInitialDataLoader';
export { SøknadProvider } from './components/SoknadProvider';
export { SøknadStep } from './components/SøknadStep';
export { SøknadStepForm } from './components/SøknadStepForm';
export { SøknadStepGuard } from './components/SøknadStepGuard';
export { SøknadSubmitErrorAlert } from './components/SøknadSubmitErrorAlert';
export { SøknadVelkommenPage } from './components/SøknadVelkommenPage';
export { InconsistentFormValuesMessage } from './consistency/InconsistentFormValuesMessage';
export { SøknadStepFormProvider } from './consistency/SøknadStepFormContext';

// Hooks
export { useAvbryt } from './hooks/useAvbryt';
export { useCheckConsistency } from './hooks/useCheckConsistency';
export { useMellomlagring } from './hooks/useMellomlagring';
export { useSaveSøknadFormValues } from './hooks/useSaveSøknadFormValues';
export { useSendSøknad } from './hooks/useSendSøknad';
export { useSøknadInnsendingPågår } from './hooks/useSøknadInnsendingPågår';
export { useSøknadsdata } from './hooks/useSøknadsdata';
export { useSøknadSendt } from './hooks/useSøknadSendt';
export { useSøknadStepForm } from './hooks/useSøknadStepForm';
export { useStartSøknad } from './hooks/useStartSøknad';
export { useStepData } from './hooks/useStepData';
export { useStepNavigation } from './hooks/useStepNavigation';

// Ruting — stien eies av SøknadProvider
export { KVITTERING_PATH } from './utils/routeUtils';

// Intern kontekst — eksportert for avansert bruk (f.eks. storybook-dekoratører)
export { SøknadAppContext } from './context/SøknadAppContext';
export { useSøknadAppContext } from './context/SøknadAppContext';
export { createSøknadAppStore } from './store/createSøknadAppStore';

// Typer
export {
    getSøknadInitialDataResult,
    type SøknadInitialDataQuery,
    type SøknadInitialDataResult,
} from './initialData/getSøknadInitialDataResult';
export type {
    FormValuesToSøknadsdata,
    IncludedStep,
    MellomlagringBlob,
    SøknadProviderProps,
    SøknadStepProps,
    StepDefinition,
    StepFormValues,
} from './types';
