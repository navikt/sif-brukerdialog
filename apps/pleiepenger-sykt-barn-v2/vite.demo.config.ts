import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig } from 'vite';
import checker from 'vite-plugin-checker';

import { getDevAppSettings } from './mock/devAppSettings.ts';

const DEMO_PUBLIC_PATH = '/sif-brukerdialog/v2-psb';

export default defineConfig({
    mode: 'msw',
    plugins: [
        tailwindcss(),
        react({ include: '**/*.{tsx}' }),
        checker({ typescript: true }),
        {
            name: 'crossorigin',
            transformIndexHtml(html) {
                return html.replace(/<link rel="stylesheet" crossorigin/g, '<link rel="stylesheet" type="text/css"');
            },
        },
        {
            name: 'html-transform',
            transformIndexHtml: (html) =>
                html.replace(
                    '{{{APP_SETTINGS}}}',
                    JSON.stringify({
                        ...getDevAppSettings(),
                        PUBLIC_PATH: DEMO_PUBLIC_PATH,
                        SIF_PUBLIC_USE_ANALYTICS: 'false',
                        SIF_PUBLIC_DEKORATOR_URL: '#',
                        K9_BRUKERDIALOG_PROSESSERING_FRONTEND_PATH: `${DEMO_PUBLIC_PATH}/api/k9-brukerdialog`,
                    }),
                ),
        },
    ],
    resolve: {
        alias: {
            '@app': resolve(import.meta.dirname, './src/app'),
        },
    },
    base: `${DEMO_PUBLIC_PATH}/`,
    define: {
        __IS_GITHUB_PAGES__: true,
        __IS_DEMO__: true,
    },
    build: {
        sourcemap: true,
        outDir: './dist-demo',
        emptyOutDir: true,
    },
});
