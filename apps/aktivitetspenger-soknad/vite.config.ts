import NavBrowserTargets from '@navikt/browserslist-config-public/vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig } from 'vite';
import checker from 'vite-plugin-checker';

export default defineConfig(({ mode }) => {
    return {
        plugins: [
            NavBrowserTargets(),
            tailwindcss(),
            react({
                include: '**/*.{tsx}',
            }),
            checker({ typescript: true }),
        ],
        resolve: {
            alias: {
                '@app': resolve(import.meta.dirname, './src/app'),
            },
        },
        base:
            mode === 'production'
                ? 'https://cdn.nav.no/dusseldorf/aktivitetspenger-soknad/dist/'
                : '/aktivitetspenger/soknad/',
        preview: {
            port: 8080,
        },
        server: {
            port: 8080,
            proxy: {
                '/mockServiceWorker.js': {
                    target: 'http://localhost:8080',
                    rewrite: () => '/aktivitetspenger/soknad/mockServiceWorker.js',
                },
            },
        },
        build: {
            sourcemap: true,
            minify: mode === 'production',
        },
        define: {
            __IS_GITHUB_PAGES__: false,
            __IS_DEMO__: false,
        },
    };
});
