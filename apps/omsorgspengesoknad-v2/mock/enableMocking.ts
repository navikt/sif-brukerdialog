import { getMaybeEnv } from '@sif/env';
import { enableMocking as enableMockingBase } from '@sif/mock-utils';

export async function enableMocking() {
    if (__IS_GITHUB_PAGES__) {
        if (getMaybeEnv('ENV') !== 'development') {
            return;
        }
        const { worker } = await import('./msw/browser');
        return worker.start({
            serviceWorker: {
                url: import.meta.env.BASE_URL + 'mockServiceWorker.js',
            },
        });
    }

    return enableMockingBase({
        loadWorker: () => import('./msw/browser'),
        mode: import.meta.env.MODE,
    });
}
