import type { RegistrertBarn } from '@sif/api/k9-brukerdialog-prosessering';
import { mockRegistrertBarn, mockRegistrerteBarn, mockSøker } from '@sif/api/mock-data';
import { OmsorgsdagerAleneomsorgApp } from '@sif/app-register';
import { SøknadAppProvider, SøknadProvider, useSøknadAppContext } from '@sif/soknad-app';
import { createISODate } from '@sif/utils';
import { type ReactElement, useEffect, useRef } from 'react';
import { MemoryRouter } from 'react-router-dom';

import { getDevAppSettings } from '../../mock/devAppSettings';
import { AppContextProvider } from '../app/context/AppContext';
import { applicationIntlMessages } from '../app/i18n';
import { APP_YTELSE, MELLOMLAGRING_VERSJON } from '../app/setup/constants';
import { søknadStepConfig, søknadStepOrder } from '../app/setup/soknadStepConfig';
import { type Søknadsdata, TidspunktForAleneomsorg } from '../app/types/Soknadsdata';
import { SøknadStepId } from '../app/types/SoknadStepId';

export const storySøknadsdata = {
    harForståttRettigheterOgPlikter: true,
    [SøknadStepId.OM_OMSORGEN_FOR_BARN]: {
        annetBarn: [],
        harAleneomsorgFor: [mockRegistrertBarn.aktørId],
    },
    [SøknadStepId.TIDSPUNKT_FOR_ALENEOMSORG]: {
        aleneomsorgTidspunkt: {
            [`idFnr_${mockRegistrertBarn.aktørId}`]: {
                tidspunktForAleneomsorg: TidspunktForAleneomsorg.SISTE_2_ÅRENE,
                dato: createISODate('2026-01-15'),
            },
        },
    },
} satisfies Søknadsdata;

interface SeedSøknadsdataProps {
    Story: () => ReactElement;
    stepId: SøknadStepId;
    søknadsdata: Søknadsdata;
}

const SeedSøknadsdata = ({ Story, stepId, søknadsdata }: SeedSøknadsdataProps) => {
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

interface SøknadStepStoryOptions {
    registrerteBarn?: RegistrertBarn[];
    søknadsdata?: Søknadsdata;
}

export const withSøknadStepStory = (
    Story: () => ReactElement,
    stepId: SøknadStepId,
    options: SøknadStepStoryOptions = {},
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
            applicationKey={OmsorgsdagerAleneomsorgApp.key}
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
                        applicationTitle={OmsorgsdagerAleneomsorgApp.tittel.nb}
                        kvitteringElement={null}>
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
