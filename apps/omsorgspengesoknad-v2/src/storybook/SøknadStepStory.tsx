import { sifApiQueryKeys } from '@sif/api';
import type { RegistrertBarn } from '@sif/api/k9-brukerdialog-prosessering';
import { mockRegistrertBarn, mockRegistrerteBarn, mockSøker } from '@sif/api/mock-data';
import { OmsorgsdagerKroniskApp } from '@sif/app-register';
import { SøknadAppProvider, SøknadProvider, useSøknadAppContext } from '@sif/soknad-app';
import { useQueryClient } from '@tanstack/react-query';
import { type ReactElement, useEffect, useRef } from 'react';
import { MemoryRouter } from 'react-router-dom';

import { getDevAppSettings } from '../../mock/devAppSettings';
import { AppContextProvider } from '../app/context/AppContext';
import { applicationIntlMessages } from '../app/i18n';
import { APP_YTELSE, MELLOMLAGRING_VERSJON } from '../app/setup/constants';
import { søknadStepConfig, søknadStepOrder } from '../app/setup/soknadStepConfig';
import { BarnSammeAdresse } from '../app/types/BarnSammeAdresse';
import type { Søknadsdata } from '../app/types/Soknadsdata';
import { SøknadStepId } from '../app/types/SoknadStepId';

export const storySøknadsdata = {
    harForståttRettigheterOgPlikter: true,
    [SøknadStepId.OM_BARNET]: {
        type: 'registrertBarn',
        registrertBarn: mockRegistrertBarn,
        sammeAdresse: BarnSammeAdresse.JA,
        kroniskEllerFunksjonshemming: false,
    },
    [SøknadStepId.LEGEERKLÆRING]: {
        vedlegg: [],
    },
} satisfies Søknadsdata;

interface SeedSøknadsdataProps {
    Story: () => ReactElement;
    stepId: SøknadStepId;
    barn: RegistrertBarn[];
    søknadsdata: Søknadsdata;
}

const SeedSøknadsdata = ({ Story, stepId, barn, søknadsdata }: SeedSøknadsdataProps) => {
    const { store } = useSøknadAppContext();
    const queryClient = useQueryClient();
    const initialized = useRef(false);

    if (!initialized.current) {
        barn.forEach((barnet) => {
            queryClient.setQueryData(sifApiQueryKeys.sisteGyldigeVedtakForAktørId(barnet.aktørId), {
                harInnvilgedeBehandlinger: false,
                saksnummer: null,
                vedtaksdato: null,
            });
        });

        const vedleggIder = [
            ...(søknadsdata[SøknadStepId.LEGEERKLÆRING]?.vedlegg ?? []).map((vedlegg) => vedlegg.id),
            ...(søknadsdata[SøknadStepId.DELT_BOSTED]?.samværsavtale ?? []).map((vedlegg) => vedlegg.id),
        ];
        if (vedleggIder.length > 0) {
            queryClient.setQueryData(
                sifApiQueryKeys.vedleggEksisterer(vedleggIder),
                vedleggIder.map((vedleggId) => ({ vedleggId, finnes: true })),
            );
        }
    }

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
    barn?: RegistrertBarn[];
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

    const barn = options.barn ?? mockRegistrerteBarn;
    return (
        <SøknadAppProvider
            applicationKey={OmsorgsdagerKroniskApp.key}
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
                <AppContextProvider value={{ søker: mockSøker, barn }}>
                    <SøknadProvider
                        config={søknadStepConfig}
                        stepOrder={søknadStepOrder}
                        ytelse={APP_YTELSE}
                        versjon={MELLOMLAGRING_VERSJON}
                        applicationTitle={OmsorgsdagerKroniskApp.tittel.nb}
                        kvitteringElement={null}>
                        <SeedSøknadsdata
                            Story={Story}
                            stepId={stepId}
                            barn={barn}
                            søknadsdata={options.søknadsdata ?? storySøknadsdata}
                        />
                    </SøknadProvider>
                </AppContextProvider>
            </MemoryRouter>
        </SøknadAppProvider>
    );
};
