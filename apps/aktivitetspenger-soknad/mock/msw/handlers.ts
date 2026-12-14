import { getDagensDatoIOslo } from '@sif/utils';
import { http, HttpResponse } from 'msw/http';
import { delay } from 'msw/utils/delay';
import { passthrough } from 'msw/utils/passthrough';

import { getScenarioMockData } from '../scenarios/scenarioer';
import { ScenarioData, ScenarioType } from '../scenarios/types';
import { store } from '../state/store';

store.init(ScenarioType.default);

const storedScenarioData = store.get() as Partial<ScenarioData>;
if (!storedScenarioData.tilgjengeligSøknad) {
    store.update({
        tilgjengeligSøknad: getScenarioMockData(store.getScenario()).tilgjengeligSøknad,
    });
}

const OPPSTART_DELAY_MS = 500;

export const handlers = [
    // cdn.nav.no leverer bl.a. fonter (SourceSans3-normal.woff2) - catch-all-handlerne under
    // ville ellers matchet disse cross-origin-kallene og svart med falsk JSON i stedet for fonten.
    http.all('https://cdn.nav.no/*', () => passthrough()),
    http.all('https://*.api.sanity.io/*', () => passthrough()),

    http.get(`**/oppslag/soker`, async () => {
        await delay(OPPSTART_DELAY_MS);
        return HttpResponse.json(store.get().søker);
    }),

    http.get(`**/oppslag/barn`, async () => {
        await delay(OPPSTART_DELAY_MS);
        return HttpResponse.json(store.get().barn || { barn: [] });
    }),

    http.get(`**/deltaker/hent-kontonummer`, async () => {
        await delay(OPPSTART_DELAY_MS);
        return HttpResponse.json(store.get().kontonummer);
    }),

    http.get('**/dato/dagens', async () => {
        await delay(OPPSTART_DELAY_MS);
        return HttpResponse.json({ dato: getDagensDatoIOslo() });
    }),

    http.post('**/aktivitetspenger/soknad/innsending', async () => {
        await delay(300);
        return HttpResponse.json({}, { status: 200 });
    }),

    http.post('**/aktivitetspenger/soknad/innsending-500feil', async () => {
        await delay(300);
        return HttpResponse.json({}, { status: 500 });
    }),

    http.post('**/aktivitetspenger/soknad/innsending-invalid-parameters', async () => {
        await delay(300);
        const errorDetails = {
            violations: [
                {
                    invalidValue: null,
                    parameterName: 'Aktivitetspengersøknad.medlemskap',
                    parameterType: 'ENTITY',
                    reason: 'Aktivitetspengersøknad.medlemskap er påkrevd, men var ikke satt',
                },
                {
                    invalidValue: null,
                    parameterName: 'MedlemskapAktivitetspenger.utenlandsopphold',
                    parameterType: 'ENTITY',
                    reason: 'MedlemskapAktivitetspenger.utenlandsopphold er påkrevd, men var ikke satt',
                },
                {
                    invalidValue: null,
                    parameterName: 'UtenlandsoppholdAktivitetspenger.land',
                    parameterType: 'ENTITY',
                    reason: 'UtenlandsoppholdAktivitetspenger.land er påkrevd, men var ikke satt',
                },
                {
                    invalidValue: null,
                    parameterName: '[].null',
                    parameterType: 'ENTITY',
                    reason: '[].null er påkrevd, men var ikke satt',
                },
            ],
            detail: 'Forespørselen inneholder valideringsfeil',
            instance: 'https://aktivitetspenger-soknad.intern.dev.nav.no/aktivitetspenger/soknad/innsending',
            properties: null,
            status: 400,
            title: 'invalid-request-parameters',
            type: '/problem-details/invalid-request-parameters',
        };
        return HttpResponse.json(errorDetails, {
            status: 400,
            headers: { 'Content-Type': 'application/problem+json' },
        });
    }),

    http.get(`**/aktivitetspenger/soknad/tilgjengelig`, async () => {
        await delay(OPPSTART_DELAY_MS);
        return HttpResponse.json(store.get().tilgjengeligSøknad);
    }),

    http.get(`**/mellomlagring/:ytelse`, async () => {
        await delay(OPPSTART_DELAY_MS);
        return HttpResponse.json(store.get().mellomlagring ?? {});
    }),

    http.post(`**/mellomlagring/:ytelse`, async ({ request }) => {
        await delay(50);
        const data = (await request.json()) as Record<string, unknown>;
        store.update({ mellomlagring: data });
        return HttpResponse.json({});
    }),

    http.put(`**/mellomlagring/:ytelse`, async ({ request }) => {
        await delay(50);
        const data = (await request.json()) as Record<string, unknown>;
        store.update({ mellomlagring: data });
        return HttpResponse.json({});
    }),

    http.delete(`**/mellomlagring/:ytelse`, () => {
        store.update({ mellomlagring: undefined });
        return HttpResponse.json({});
    }),

    http.get(`*`, () => HttpResponse.json({}, { status: 200 })),
    http.post(`*`, () => HttpResponse.json({}, { status: 200 })),
];
