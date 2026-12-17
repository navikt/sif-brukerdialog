import type { Meta, StoryObj } from '@storybook/react-vite';

import { StorybookDecorator } from '../../storybook/StorybookDecorator';
import { IngenTilgangPage } from './IngenTilgangPage';

const meta: Meta<typeof IngenTilgangPage> = {
    title: 'Pages/IngenTilgangPage',
    component: IngenTilgangPage,
    decorators: [StorybookDecorator],
    args: {
        applicationTitle: 'Tittel på søknad',
    },
};

export default meta;

type Story = StoryObj<typeof IngenTilgangPage>;

export const Default: Story = {};

export const Under18MedPapirsøknad: Story = {
    args: {
        veiledningForSøkereUnder18År: {
            variant: 'papirsøknad',
            papirsøknadUrl: 'https://www.nav.no/start/soknad-pleiepenger',
        },
    },
};

export const Under18MedKontaktlenke: Story = {
    args: {
        veiledningForSøkereUnder18År: {
            variant: 'kontaktOss',
        },
    },
};
