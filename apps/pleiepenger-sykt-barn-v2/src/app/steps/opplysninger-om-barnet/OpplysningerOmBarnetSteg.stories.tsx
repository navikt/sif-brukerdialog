import { RegistrertBarn } from '@sif/api/k9-brukerdialog-prosessering';
import { mockRegistrerteBarn, mockSøker } from '@sif/api/mock-data';
import { PleiepengerSyktBarnApp } from '@sif/app-register';
import { SøknadAppProvider, SøknadProvider } from '@sif/soknad-app';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';

import { getDevAppSettings } from '../../../../mock/devAppSettings';
import { AppContextProvider } from '../../context/AppContext';
import { applicationIntlMessages } from '../../i18n';
import { APP_YTELSE, MELLOMLAGRING_VERSJON } from '../../setup/constants';
import { søknadStepConfig, søknadStepOrder } from '../../setup/soknadStepConfig';
import { OpplysningerOmBarnetSteg } from './OpplysningerOmBarnetSteg';

const withStoryProviders = (Story: () => ReactElement, barn: RegistrertBarn[]) => {
    if (!document.getElementById('nav:appSettings')) {
        const script = document.createElement('script');
        script.type = 'text/json';
        script.id = 'nav:appSettings';
        script.textContent = JSON.stringify(getDevAppSettings());
        document.head.appendChild(script);
    }

    return (
        <SøknadAppProvider
            applicationKey={PleiepengerSyktBarnApp.key}
            intlConfig={{ intlMessages: applicationIntlMessages }}>
            <MemoryRouter initialEntries={['/soknad/opplysninger-om-barnet']}>
                <AppContextProvider value={{ søker: mockSøker, barn }}>
                    <SøknadProvider
                        config={søknadStepConfig}
                        stepOrder={søknadStepOrder}
                        ytelse={APP_YTELSE}
                        versjon={MELLOMLAGRING_VERSJON}
                        applicationTitle={PleiepengerSyktBarnApp.tittel.nb}
                        kvitteringElement={null}>
                        <Story />
                    </SøknadProvider>
                </AppContextProvider>
            </MemoryRouter>
        </SøknadAppProvider>
    );
};

const meta: Meta<typeof OpplysningerOmBarnetSteg> = {
    title: 'Steg/Barn',
    component: OpplysningerOmBarnetSteg,
};

export default meta;

type Story = StoryObj<typeof OpplysningerOmBarnetSteg>;

export const MedRegistrerteBarn: Story = {
    decorators: [(Story) => withStoryProviders(Story, mockRegistrerteBarn)],
};

export const UtenRegistrerteBarn: Story = {
    decorators: [(Story) => withStoryProviders(Story, [])],
};
