import { http, HttpResponse } from 'msw/http';
import { passthrough } from 'msw/utils/passthrough';

import { mockData } from '../data';
import { getMellomlagringHandlers } from './mellomlagringHandlers';

export const getHandlers = () => [
    http.all('https://cdn.nav.no/*', () => passthrough()),
    http.all('https://*.api.sanity.io/*', () => passthrough()),
    http.all('https://widget.uxsignals.com/*', () => passthrough()),
    // La uxsignals-kall passere gjennom til faktisk server
    http.get('**/oppslag/soker', () => {
        return HttpResponse.json(mockData.søker);
    }),
    http.get('**/oppslag/barn', () => {
        return HttpResponse.json(mockData.barn);
    }),
    http.get('**/oppslag/arbeidsgiver', () => {
        return HttpResponse.json(mockData.arbeidsgiver);
    }),
    http.get('**/opplaringsinstitusjoner/aktive', () => {
        return HttpResponse.json(mockData.institusjoner);
    }),
    http.post('**/opplaringspenger/innsending', () => {
        return HttpResponse.json({});
    }),
    http.post('**/vedlegg/eksisterer', async ({ request }) => {
        const { vedleggIder } = (await request.json()) as { vedleggIder: string[] };
        return HttpResponse.json(vedleggIder.map((vedleggId) => ({ vedleggId, finnes: true })));
    }),
    http.post('**/vedlegg', () => {
        return HttpResponse.json({}, { headers: { location: '/vedlegg/123' } });
    }),
    http.delete('**/vedlegg/*', () => {
        return HttpResponse.json({});
    }),
    ...getMellomlagringHandlers('opplæringspenger_mellomlagring'),
];
