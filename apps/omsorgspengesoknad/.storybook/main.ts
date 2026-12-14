// This file has been automatically migrated to valid ESM format by Storybook.
import { createRequire } from 'node:module';
import { join, dirname } from 'path';

const require = createRequire(import.meta.url);

function getAbsolutePath(value) {
    return dirname(require.resolve(join(value, 'package.json')));
}

const config = {
    stories: ['../src/**/*.stories.tsx'],

    addons: [getAbsolutePath('@storybook/addon-docs')],

    storySorts: [
        {
            method: 'alphabetical',
            order: ['Components', 'Steps', ['OmBarnet', 'Legeerklæring', 'DeltBosted', 'Oppsummering'], 'Pages'],
        },
    ],
    framework: {
        name: getAbsolutePath('@storybook/react-vite'),
        options: {},
    },

    features: {
        docgenServer: false,
    },

    typescript: {
        reactDocgen: false,
    },
};

export default config;
