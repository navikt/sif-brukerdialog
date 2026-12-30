import { OpplæringspengerApp } from '@sif/app-register';
import { SøknadAppProvider } from '@sif/soknad-app';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';

import { applicationIntlMessages } from '../../i18n';
import { KvitteringPage } from './KvitteringPage';

const meta: Meta<typeof KvitteringPage> = {
    title: 'Sider/KvitteringPage',
    component: KvitteringPage,
    decorators: [
        (Story) => (
            <SøknadAppProvider
                applicationKey={OpplæringspengerApp.key}
                intlConfig={{ intlMessages: applicationIntlMessages }}>
                <MemoryRouter>
                    <Story />
                </MemoryRouter>
            </SøknadAppProvider>
        ),
    ],
};

export default meta;

export const Kvittering: StoryObj<typeof KvitteringPage> = {};
