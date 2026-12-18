import { mockRegistrerteBarn, mockSøker } from '@sif/api/mock-data';
import { OmsorgsdagerAnnenForelderIkkeTilsynApp } from '@sif/app-register';
import { SøknadAppProvider, SøknadProvider } from '@sif/soknad-app';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';

import { getDevAppSettings } from '../../../../mock/devAppSettings';
import { AppContextProvider } from '../../context/AppContext';
import { applicationIntlMessages } from '../../i18n';
import { APP_YTELSE, MELLOMLAGRING_VERSJON } from '../../setup/constants';
import { søknadStepConfig, søknadStepOrder } from '../../setup/soknadStepConfig';
import { VelkommenPage } from './VelkommenPage';

const meta: Meta<typeof VelkommenPage> = {
    title: 'Sider/VelkommenPage',
    component: VelkommenPage,
    decorators: [
        (Story) => {
            if (!document.getElementById('nav:appSettings')) {
                const script = document.createElement('script');
                script.type = 'text/json';
                script.id = 'nav:appSettings';
                script.textContent = JSON.stringify(getDevAppSettings());
                document.head.appendChild(script);
            }
            return (
                <SøknadAppProvider
                    applicationKey={OmsorgsdagerAnnenForelderIkkeTilsynApp.key}
                    intlConfig={{ intlMessages: applicationIntlMessages }}>
                    <MemoryRouter>
                        <AppContextProvider value={{ søker: mockSøker, registrerteBarn: mockRegistrerteBarn }}>
                            <SøknadProvider
                                config={søknadStepConfig}
                                stepOrder={søknadStepOrder}
                                ytelse={APP_YTELSE}
                                versjon={MELLOMLAGRING_VERSJON}
                                applicationTitle={OmsorgsdagerAnnenForelderIkkeTilsynApp.tittel.nb}
                                kvitteringElement={null}>
                                <Story />
                            </SøknadProvider>
                        </AppContextProvider>
                    </MemoryRouter>
                </SøknadAppProvider>
            );
        },
    ],
};
export default meta;

export const Velkommen: StoryObj<typeof VelkommenPage> = {};
