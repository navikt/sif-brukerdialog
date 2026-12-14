import type { StorybookConfig } from '@storybook/react-vite';

import { dirname } from 'path';

import { fileURLToPath } from 'url';

function getAbsolutePath(value: string) {
    return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}

const config: StorybookConfig = {
    stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
    addons: [getAbsolutePath('@storybook/addon-a11y')],
    storySorts: [
        {
            method: 'alphabetical',
        },
    ],
    framework: getAbsolutePath('@storybook/react-vite'),
    features: {
        docgenServer: false,
    },
    typescript: {
        reactDocgen: false,
    },
};
export default config;
