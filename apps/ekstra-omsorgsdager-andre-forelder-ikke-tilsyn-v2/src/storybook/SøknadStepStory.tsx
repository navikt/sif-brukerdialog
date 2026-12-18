import type { RegistrertBarn } from '@sif/api/k9-brukerdialog-prosessering';
import { mockRegistrerteBarn, mockSøker } from '@sif/api/mock-data';
import { OmsorgsdagerAnnenForelderIkkeTilsynApp } from '@sif/app-register';
import { SøknadAppProvider, SøknadProvider, useSøknadAppContext } from '@sif/soknad-app';
import { createISODate } from '@sif/utils';
import { type ReactElement, useEffect, useRef } from 'react';
import { MemoryRouter } from 'react-router-dom';

import { getDevAppSettings } from '../../mock/devAppSettings';
import { AppContextProvider } from '../app/context/AppContext';
import { applicationIntlMessages } from '../app/i18n';
import { APP_YTELSE, MELLOMLAGRING_VERSJON } from '../app/setup/constants';
import { søknadStepConfig, søknadStepOrder } from '../app/setup/soknadStepConfig';
import { AnnenForelderSituasjon, type Søknadsdata } from '../app/types/Soknadsdata';
import { SøknadStepId } from '../app/types/SoknadStepId';

export const storySøknadsdata = {
    harForståttRettigheterOgPlikter: true,
    [SøknadStepId.OM_ANNEN_FORELDER]: {
        søknadId: 'story-søknad-id',
        navn: 'Ola Nordmann',
        fnr: '01010112345',
    },
    [SøknadStepId.ANNEN_FORELDERS_SITUASJON]: {
        situasjon: AnnenForelderSituasjon.SYKDOM,
        situasjonBeskrivelse: 'Langvarig sykdom',
        periodeFraOgMed: createISODate('2026-01-01'),
        periodeTilOgMed: createISODate('2026-12-31'),
    },
    [SøknadStepId.OM_BARNA]: { andreBarn: [] },
} satisfies Søknadsdata;

const SeedSøknadsdata = ({
    Story,
    stepId,
    søknadsdata,
}: {
    Story: () => ReactElement;
    stepId: SøknadStepId;
    søknadsdata: Søknadsdata;
}) => {
    const { store } = useSøknadAppContext();
    const initialized = useRef(false);

    useEffect(() => {
        if (!initialized.current) {
            initialized.current = true;
            const storyData = { ...søknadsdata };
            delete storyData[stepId];
            store.getState().init({
                versjon: MELLOMLAGRING_VERSJON,
                resumeStepId: stepId,
                søknadsdata: storyData,
            });
        }
    }, [stepId, store, søknadsdata]);

    return <Story />;
};

export const withSøknadStepStory = (
    Story: () => ReactElement,
    stepId: SøknadStepId,
    options: { registrerteBarn?: RegistrertBarn[]; søknadsdata?: Søknadsdata } = {},
) => {
    const appSettings = getDevAppSettings();
    if (!document.getElementById('nav:appSettings')) {
        const script = document.createElement('script');
        script.type = 'text/json';
        script.id = 'nav:appSettings';
        script.textContent = JSON.stringify(appSettings);
        document.head.appendChild(script);
    }

    return (
        <SøknadAppProvider
            applicationKey={OmsorgsdagerAnnenForelderIkkeTilsynApp.key}
            useAnalytics={false}
            appStatusConfig={{
                sanityConfig: {
                    projectId: appSettings.SIF_PUBLIC_APPSTATUS_PROJECT_ID,
                    dataset: appSettings.SIF_PUBLIC_APPSTATUS_DATASET,
                },
            }}
            intlConfig={{
                intlMessages: applicationIntlMessages,
                useLanguageSelector: appSettings.SIF_PUBLIC_FEATURE_NYNORSK === 'on',
            }}>
            <MemoryRouter initialEntries={[`/soknad/${søknadStepConfig[stepId].route}`]}>
                <AppContextProvider
                    value={{ søker: mockSøker, registrerteBarn: options.registrerteBarn ?? mockRegistrerteBarn }}>
                    <SøknadProvider
                        config={søknadStepConfig}
                        stepOrder={søknadStepOrder}
                        ytelse={APP_YTELSE}
                        versjon={MELLOMLAGRING_VERSJON}
                        applicationTitle={OmsorgsdagerAnnenForelderIkkeTilsynApp.tittel.nb}
                        kvitteringElement={null}
                        formValuesToSøknadsdata={() => undefined}>
                        <SeedSøknadsdata
                            Story={Story}
                            stepId={stepId}
                            søknadsdata={options.søknadsdata ?? storySøknadsdata}
                        />
                    </SøknadProvider>
                </AppContextProvider>
            </MemoryRouter>
        </SøknadAppProvider>
    );
};
