import { OpplæringspengerApp } from '@sif/app-register';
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

import { applicationIntlMessages, useAppIntl } from '../i18n';
import { lenker } from '../lenker';

const applicationTitle = OpplæringspengerApp.tittel.nb;

const meta: Meta = {
    title: 'Sider/Støttesider og feilsider',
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

type Story = StoryObj;

export const Laster: Story = {
    render: () => <LoadingPage applicationTitle={applicationTitle} />,
};

export const IngenTilgang: Story = {
    render: () => (
        <IngenTilgangPage
            applicationTitle={applicationTitle}
            veiledningForSøkereUnder18År={{ variant: 'papirsøknad', papirsøknadUrl: lenker.papirskjema }}
        />
    ),
};

export const KunneIkkeHenteOpplysninger: Story = {
    render: () => <InitialDataErrorPage applicationTitle={applicationTitle} />,
};

export const MellomlagringFeilet: Story = {
    render: () => <MellomlagringErrorPage applicationTitle={applicationTitle} onStartPåNytt={async () => undefined} />,
};

export const TjenestenErIkkeTilgjengelig: Story = {
    render: function TjenestenErIkkeTilgjengeligStory() {
        const { text } = useAppIntl();
        return (
            <ApplicationPage applicationTitle={text('@sifSoknadUi.applicationUnavailable.pageTitle')} headerLevel="1">
                <ApplicationUnavailableContent />
            </ApplicationPage>
        );
    },
};

export const UventetFeil: Story = {
    render: () => <FallbackErrorPage />,
};
