import { OmsorgsdagerAnnenForelderIkkeTilsynApp } from '@sif/app-register';
import { SøknadAppProvider } from '@sif/soknad-app';
import {
    ApplicationPage,
    ApplicationUnavailableContent,
    FallbackErrorPage,
    IngenTilgangPage,
    InitialDataErrorPage,
    LoadingPage,
    MellomlagringErrorPage,
} from '@sif/soknad-ui';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';

import { getDevAppSettings } from '../../../mock/devAppSettings';
import { applicationIntlMessages } from '../i18n';
import { getLenker } from '../lenker';

const meta: Meta = {
    title: 'Sider/Støttesider og feilsider',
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
                        <Story />
                    </MemoryRouter>
                </SøknadAppProvider>
            );
        },
    ],
};
export default meta;

type Story = StoryObj;
const title = OmsorgsdagerAnnenForelderIkkeTilsynApp.tittel.nb;

export const Laster: Story = { render: () => <LoadingPage applicationTitle={title} /> };
export const IngenTilgang: Story = {
    render: () => (
        <IngenTilgangPage
            applicationTitle={title}
            veiledningForSøkereUnder18År={{
                variant: 'papirsøknad',
                papirsøknadUrl: getLenker('nb').papirskjema,
            }}
        />
    ),
};
export const KunneIkkeHenteOpplysninger: Story = {
    render: () => <InitialDataErrorPage applicationTitle={title} />,
};
export const MellomlagringFeilet: Story = {
    render: () => <MellomlagringErrorPage applicationTitle={title} onStartPåNytt={async () => undefined} />,
};
export const TjenestenErIkkeTilgjengelig: Story = {
    render: () => (
        <ApplicationPage applicationTitle={title}>
            <ApplicationUnavailableContent />
        </ApplicationPage>
    ),
};
export const UventetFeil: Story = { render: () => <FallbackErrorPage /> };
