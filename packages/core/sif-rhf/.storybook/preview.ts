import '@navikt/ds-css';

import type { Preview } from '@storybook/react-vite';

import { withRhfForm } from '../src/storybook/withRhfForm';

const preview: Preview = {
    decorators: [withRhfForm],
    parameters: {
        a11y: {
            test: 'todo',
        },
        layout: 'padded',
    },
};

export default preview;
