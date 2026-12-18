import { PleiepengerSyktBarnApp } from '@sif/app-register';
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
import { applicationIntlMessages, useAppIntl } from '../i18n';
import { getLenker } from '../lenker';
import { SøknadUtilgjengeligInnhold } from './SøknadUtilgjengeligInnhold';

const applicationTitle = PleiepengerSyktBarnApp.tittel.nb;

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
                    applicationKey={PleiepengerSyktBarnApp.key}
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

export const Laster: Story = {
    render: () => <LoadingPage applicationTitle={applicationTitle} />,
};

export const IngenTilgang: Story = {
    render: () => (
        <IngenTilgangPage
            applicationTitle={applicationTitle}
            veiledningForSøkereUnder18År={{
                variant: 'papirsøknad',
                papirsøknadUrl: getLenker().pleiepengerBrevskjema,
            }}
        />
    ),
};

export const KunneIkkeHenteOpplysninger: Story = {
    render: () => <InitialDataErrorPage applicationTitle={applicationTitle} />,
};

export const MellomlagringFeilet: Story = {
    render: () => (
        <MellomlagringErrorPage applicationTitle={applicationTitle} onStartPåNytt={async () => undefined} />
    ),
};

export const TjenestenErIkkeTilgjengelig: Story = {
    render: function TjenestenErIkkeTilgjengeligStory() {
        const { text } = useAppIntl();
        return (
            <ApplicationPage applicationTitle={text('application.title')} headerLevel="1">
                <ApplicationUnavailableContent>
                    <SøknadUtilgjengeligInnhold />
                </ApplicationUnavailableContent>
            </ApplicationPage>
        );
    },
};

export const UventetFeil: Story = {
    render: () => <FallbackErrorPage />,
};
