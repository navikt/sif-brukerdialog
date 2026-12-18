import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { passthrough } from 'msw/utils/passthrough';

import { ScenarioType } from '../scenarios/types';
import { store } from '../state/store';

store.init(ScenarioType.default);

const OPPSTART_DELAY_MS = 500;

export const handlers = [
    http.all('https://cdn.nav.no/*', () => passthrough()),
    http.all('https://*.api.sanity.io/*', () => passthrough()),
    http.all('https://widget.uxsignals.com/*', () => passthrough()),

    http.get('**/oppslag/soker', async () => {
        await delay(OPPSTART_DELAY_MS);
        if (store.get().initialDataFeiler) {
            return HttpResponse.json({ title: 'Kunne ikke hente søker' }, { status: 500 });
        }
        return HttpResponse.json(store.get().søker);
    }),
    http.get('**/oppslag/barn', async () => {
        await delay(OPPSTART_DELAY_MS);
        return HttpResponse.json(store.get().barn);
    }),
    http.get('**/mellomlagring/:ytelse', async () => {
        await delay(OPPSTART_DELAY_MS);
        return HttpResponse.json(store.get().mellomlagring ?? {});
    }),
    http.post('**/mellomlagring/:ytelse', async ({ request }) => {
        store.update({ mellomlagring: (await request.json()) as Record<string, unknown> });
        return HttpResponse.json({});
    }),
    http.put('**/mellomlagring/:ytelse', async ({ request }) => {
        store.update({ mellomlagring: (await request.json()) as Record<string, unknown> });
        return HttpResponse.json({});
    }),
    http.delete('**/mellomlagring/:ytelse', () => {
        store.update({ mellomlagring: undefined });
        return HttpResponse.json({});
    }),
    http.post('**/omsorgspenger-midlertidig-alene/innsending', () => HttpResponse.json({}, { status: 202 })),
    http.get('**/dekoratoren/**', () => new HttpResponse(null, { status: 200 })),
];
