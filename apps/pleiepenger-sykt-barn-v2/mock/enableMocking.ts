import { enableMocking as enableMockingBase } from '@sif/mock-utils';

export const enableMocking = () =>
    enableMockingBase({
        loadWorker: () => import('./msw/browser'),
        mode: import.meta.env.MODE,
    });
