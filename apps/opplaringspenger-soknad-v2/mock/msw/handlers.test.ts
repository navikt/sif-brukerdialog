// @vitest-environment node
import { http, HttpResponse } from 'msw/http';
import { setupServer } from 'msw/node';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { getDevAppSettings } from '../devAppSettings';
import { handlers } from './handlers';

const server = setupServer(
    ...handlers,
    http.get('*', () => new HttpResponse('export {};', { headers: { 'Content-Type': 'application/javascript' } })),
);

beforeAll(() => server.listen());
afterAll(() => server.close());

describe('API-mocker i Storybook', () => {
    it.each(['mellomlagring/MellomlagringYtelse.ts', 'vedlegg/useVedlegg.ts'])(
        'slipper gjennom modulimporten %s uten å returnere JSON',
        async (modul) => {
            const response = await fetch(
                `http://localhost/@fs/workspace/packages/core/sif-api/src/k9-brukerdialog-prosessering/${modul}`,
            );

            expect(response.headers.get('Content-Type')).toBe('application/javascript');
        },
    );

    it('returnerer fortsatt JSON for mellomlagringskall til API-et', async () => {
        const apiPath = getDevAppSettings().K9_BRUKERDIALOG_PROSESSERING_FRONTEND_PATH;
        const response = await fetch(`http://localhost${apiPath}/mellomlagring/OPPLARINGSPENGER`);

        expect(response.status).toBe(200);
        expect(response.headers.get('Content-Type')).toContain('application/json');
    });
});
