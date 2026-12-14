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
    http.post('**/omsorgsdager-aleneomsorg/innsending', () => {
        return HttpResponse.json({});
    }),
    ...getMellomlagringHandlers('OMSORGSDAGER_ALENEOMSORG', 'mellomlagring/OMSORGSDAGER_ALENEOMSORG'),

    // Stopp alle andre kall (Dekoratøren og andre tredjepartstjenester)
];
