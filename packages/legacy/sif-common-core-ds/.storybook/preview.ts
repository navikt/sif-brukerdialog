import { Preview } from '@storybook/react-vite';
import initialize from 'msw-storybook-addon';
import { mswLoader } from 'msw-storybook-addon/csf3';
import '@navikt/ds-css';

initialize();

const preview: Preview = {
    initialGlobals: {
        locale: 'nb',
    },
    globalTypes: {
        locale: {
            name: 'Språk',
            description: 'Velg språk som skal brukes i komponenten',
            toolbar: {
                icon: 'globe',
                items: [
                    { value: 'nb', title: 'Bokmål' },
                    { value: 'nn', title: 'Nynorsk' },
                ],
            },
        },
    },
    loaders: [mswLoader()],
    parameters: {
        actions: { argTypesRegex: '^on[A-Z].*' },

        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/,
            },
        },
    },
};

export default preview;
