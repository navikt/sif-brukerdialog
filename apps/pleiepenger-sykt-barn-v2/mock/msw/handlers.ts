import { EnvKey, getRequiredEnv } from '@sif/env';
import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';

import { ScenarioType } from '../scenarios/types';
import { store } from '../state/store';

store.init(ScenarioType.default);

const vedleggStore = new Map<string, { name: string; type: string; content: ArrayBuffer }>();
let nextVedleggId = 0;
let innsendingFeilReturnert = false;

const getVedleggUrl = (vedleggId: string) =>
    `${getRequiredEnv(EnvKey.K9_BRUKERDIALOG_PROSESSERING_FRONTEND_PATH)}/vedlegg/${vedleggId}`;

export const handlers = [
    http.get('**/oppslag/soker', async () => {
        await delay(100);
        return HttpResponse.json(store.get().søker);
    }),
    http.get('**/oppslag/barn', async () => {
        await delay(100);
        return HttpResponse.json(store.get().barn);
    }),
    http.get('**/oppslag/arbeidsgiver', () => {
        if (store.get().feilVedHentingAvArbeidsgivere) {
            return HttpResponse.json({}, { status: 500 });
        }
        return HttpResponse.json(
            store.get().arbeidsgivere ?? {
                organisasjoner: [],
                frilansoppdrag: [],
                privateArbeidsgivere: [],
            },
        );
    }),
    http.post('**/pleiepenger-sykt-barn/innsending', () => {
        if (store.get().feilVedFørsteInnsending && !innsendingFeilReturnert) {
            innsendingFeilReturnert = true;
            return HttpResponse.json({}, { status: 500 });
        }
        return HttpResponse.json({}, { status: 202 });
    }),
    http.post('**/vedlegg', async ({ request }) => {
        const formData = await request.formData();
        const vedlegg = formData.get('vedlegg');
        if (!(vedlegg instanceof File)) {
            return HttpResponse.json({ message: 'Mangler vedlegg i request' }, { status: 400 });
        }

        const vedleggId = `mock-vedlegg-${++nextVedleggId}`;
        vedleggStore.set(vedleggId, {
            name: vedlegg.name,
            type: vedlegg.type,
            content: await vedlegg.arrayBuffer(),
        });
        return new HttpResponse(null, {
            headers: {
                Location: getVedleggUrl(vedleggId),
                'access-control-expose-headers': 'Location',
            },
        });
    }),
    http.post('**/vedlegg/eksisterer', async ({ request }) => {
        const { vedleggIder } = (await request.json()) as { vedleggIder: string[] };
        return HttpResponse.json(
            vedleggIder.map((vedleggId) => ({
                vedleggId,
                finnes: !store.get().vedleggEksistererIkke,
            })),
        );
    }),
    http.get('**/vedlegg/:vedleggId', ({ params }) => {
        const vedlegg = vedleggStore.get(String(params.vedleggId));
        if (!vedlegg) {
            return HttpResponse.json({ message: 'Vedlegg ikke funnet' }, { status: 404 });
        }
        return new HttpResponse(vedlegg.content, {
            headers: {
                'Content-Type': vedlegg.type || 'application/octet-stream',
                'Content-Disposition': `inline; filename="${encodeURIComponent(vedlegg.name)}"`,
            },
        });
    }),
    http.delete('**/vedlegg/:vedleggId', ({ params }) => {
        vedleggStore.delete(String(params.vedleggId));
        return HttpResponse.json({});
    }),
    http.get('**/mellomlagring/PLEIEPENGER_SYKT_BARN', () => HttpResponse.json(store.get().mellomlagring ?? {})),
    http.post('**/mellomlagring/PLEIEPENGER_SYKT_BARN', async ({ request }) => {
        const mellomlagring = (await request.json()) as Record<string, unknown>;
        store.update({ mellomlagring });
        return HttpResponse.json({});
    }),
    http.put('**/mellomlagring/PLEIEPENGER_SYKT_BARN', async ({ request }) => {
        const mellomlagring = (await request.json()) as Record<string, unknown>;
        store.update({ mellomlagring });
        return HttpResponse.json({});
    }),
    http.delete('**/mellomlagring/PLEIEPENGER_SYKT_BARN', () => {
        store.update({ mellomlagring: undefined });
        return HttpResponse.json({});
    }),
];
