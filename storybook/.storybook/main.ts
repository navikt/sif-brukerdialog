import type { StorybookConfig } from '@storybook/react-vite';
import { basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import configuration from '../storybooks.json' with { type: 'json' };

const { storybooks } = configuration;

function getAbsolutePath(value: string) {
    return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}

const config: StorybookConfig = {
    framework: getAbsolutePath('@storybook/react-vite'),
    stories: ['../src/**/*.mdx'],
    addons: [getAbsolutePath('@storybook/addon-docs')],
    refs: (_config, { configType }) =>
        Object.fromEntries(
            storybooks.map(({ workspace, port, path }) => [
                workspace.replaceAll('/', '-'),
                {
                    title: basename(workspace),
                    url: configType === 'DEVELOPMENT' ? `http://localhost:${port}` : `../${path}/`,
                    expanded: false,
                },
            ]),
        ),
    core: {
        disableTelemetry: true,
    },
};

export default config;
