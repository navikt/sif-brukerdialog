import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { passthrough } from 'msw/utils/passthrough';

import { ScenarioType } from '../scenarios/types';
import { store } from '../state/store';

store.init(ScenarioType.default);

let vedleggCounter = 0;
const vedlegg = new Map<string, { content: ArrayBuffer; name: string; type: string }>();
const OPPSTART_DELAY_MS = 500;

const getVedleggId = (requestUrl: string) => {
    const match = /\/vedlegg\/([^/?]+)/.exec(new URL(requestUrl).pathname);
    return match?.[1];
};

export const handlers = [
    http.all('https://cdn.nav.no/*', () => passthrough()),
    http.all('https://*.api.sanity.io/*', () => passthrough()),
    http.all('https://widget.uxsignals.com/*', () => passthrough()),
    http.all('https://dekoratoren.ekstern.dev.nav.no/*', () => passthrough()),
    http.get('**/oppslag/soker', async () => {
        await delay(OPPSTART_DELAY_MS);
        if (store.get().initialDataFeiler) {
            return HttpResponse.json({ title: 'Kunne ikke hente søker' }, { status: 500 });
        }
        return HttpResponse.json(store.get().søker);
    }),
    http.get('**/oppslag/barn', () => HttpResponse.json(store.get().barn)),
    http.get('**/oppslag/arbeidsgiver', () => {
        if (store.get().feilVedHentingAvArbeidsgivere) {
            return HttpResponse.json({ title: 'Kunne ikke hente arbeidsgivere' }, { status: 500 });
        }
        return HttpResponse.json(store.get().arbeidsgivere);
    }),
    http.get('**/opplaringsinstitusjoner/aktive', () => HttpResponse.json(store.get().institusjoner)),
    http.get('**/api/k9-brukerdialog/mellomlagring/:ytelse', () => HttpResponse.json(store.get().mellomlagring ?? {})),
    http.post('**/api/k9-brukerdialog/mellomlagring/:ytelse', async ({ request }) => {
        store.update({ mellomlagring: (await request.json()) as Record<string, unknown> });
        return HttpResponse.json({});
    }),
    http.put('**/api/k9-brukerdialog/mellomlagring/:ytelse', async ({ request }) => {
        store.update({ mellomlagring: (await request.json()) as Record<string, unknown> });
        return HttpResponse.json({});
    }),
    http.delete('**/api/k9-brukerdialog/mellomlagring/:ytelse', () => {
        store.update({ mellomlagring: undefined });
        return HttpResponse.json({});
    }),
    // Vedlegg lagres bare i minnet, så de regnes som at de finnes (også etter reload), med mindre scenarioet sier noe annet
    http.post('**/api/k9-brukerdialog/vedlegg/eksisterer', async ({ request }) => {
        const { vedleggIder } = (await request.json()) as { vedleggIder: string[] };
        const { gjenståendeFeilIVedleggskontroll = 0, vedleggMangler } = store.get();
        if (gjenståendeFeilIVedleggskontroll > 0) {
            store.update({ gjenståendeFeilIVedleggskontroll: gjenståendeFeilIVedleggskontroll - 1 });
            return new HttpResponse(null, { status: 500 });
        }
        const finnes = !vedleggMangler;
        return HttpResponse.json(vedleggIder.map((vedleggId) => ({ vedleggId, finnes })));
    }),
    http.post('**/api/k9-brukerdialog/vedlegg', async ({ request }) => {
        const file = (await request.formData()).get('vedlegg');
        if (!(file instanceof File)) {
            return HttpResponse.json({ title: 'Mangler vedlegg' }, { status: 400 });
        }
        vedleggCounter += 1;
        const id = `mock-vedlegg-${vedleggCounter}`;
        vedlegg.set(id, { content: await file.arrayBuffer(), name: file.name, type: file.type });
        return new HttpResponse(null, {
            headers: {
                Location: `/vedlegg/${id}`,
                'Access-Control-Expose-Headers': 'Location',
            },
        });
    }),
    http.get('**/api/k9-brukerdialog/vedlegg/:vedleggId', ({ request }) => {
        const file = vedlegg.get(getVedleggId(request.url) ?? '');
        if (!file) return HttpResponse.json({ title: 'Vedlegg ikke funnet' }, { status: 404 });
        return new HttpResponse(file.content, {
            headers: {
                'Content-Type': file.type || 'application/octet-stream',
                'Content-Disposition': `inline; filename="${encodeURIComponent(file.name)}"`,
            },
        });
    }),
    http.delete('**/api/k9-brukerdialog/vedlegg/:vedleggId', ({ request }) => {
        vedlegg.delete(getVedleggId(request.url) ?? '');
        return HttpResponse.json({});
    }),
    http.post('**/opplaringspenger/innsending', () => HttpResponse.json({}, { status: 202 })),
];
