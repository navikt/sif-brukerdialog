import '@navikt/ds-css';

import { withIntl } from './withIntl';

const preview = {
    decorators: [withIntl],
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
    parameters: {
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/,
            },
        },
        a11y: {
            test: 'todo',
        },
        layout: 'padded',
    },
};

export default preview;
