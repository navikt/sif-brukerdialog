import { http, HttpResponse } from 'msw/http';
import { passthrough } from 'msw/utils/passthrough';

import { mockData } from '../data';
import { getMellomlagringHandlers } from './mellomlagringHandlers';

export const getHandlers = () => [
    http.all('https://cdn.nav.no/*', () => passthrough()),
    http.all('https://*.api.sanity.io/*', () => passthrough()),
    http.all('https://widget.uxsignals.com/*', () => passthrough()),
    http.get('**/oppslag/soker', () => {
        return HttpResponse.json(mockData.søker);
    }),
    http.get('**/oppslag/barn', () => {
        return HttpResponse.json(mockData.barn);
    }),
    http.post('**/omsorgspenger-utbetaling-snf/innsending', () => {
        return HttpResponse.json({});
    }),
    http.post('**/vedlegg', () => {
        return HttpResponse.json({}, { headers: { location: '/vedlegg/123' } });
    }),
    http.delete('**/vedlegg/*', () => {
        return HttpResponse.json({});
    }),

    ...getMellomlagringHandlers('OMSORGSPENGER_UTBETALING_SNF', 'mellomlagring/OMSORGSPENGER_UTBETALING_SNF'),
];
