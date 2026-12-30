import type { Preview } from '@storybook/react-vite';

import { getDevAppSettings } from '../mock/devAppSettings';
import { worker } from '../mock/msw/browser';
import { ScenarioType } from '../mock/scenarios/types';
import { store } from '../mock/state/store';
import { initApiClients } from '../src/app/api/initApiClients';
import '../src/app.css';

const preview: Preview = {
    beforeAll: async () => {
        const script = document.createElement('script');
        script.type = 'application/json';
        script.id = 'nav:appSettings';
        script.textContent = JSON.stringify({
            ...getDevAppSettings(),
            PUBLIC_PATH: new URL('.', document.baseURI).pathname,
        });
        document.head.appendChild(script);
        initApiClients();

        await worker.start({
            serviceWorker: {
                url: new URL('mockServiceWorker.js', document.baseURI).href,
            },
            quiet: true,
        });

        return () => {
            worker.stop();
            script.remove();
        };
    },
    beforeEach: () => {
        store.setScenario(ScenarioType.default);
    },
    parameters: {
        layout: 'fullscreen',
        actions: { argTypesRegex: '^on[A-Z].*' },

        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/,
            },
        },

        a11y: {
            // 'todo' - show a11y violations in the test UI only
            // 'error' - fail CI on a11y violations
            // 'off' - skip a11y checks entirely
            test: 'todo',
        },
    },
};

export default preview;
