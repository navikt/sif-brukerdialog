import type { aktivitetspenger } from '@sif/k9-brukerdialog-prosessering-api';
import { getDagensDatoIOslo } from '@sif/utils';
import { http, HttpResponse } from 'msw/http';
import { passthrough } from 'msw/utils/passthrough';

import { ScenarioType } from '../scenarios/types';
import { store } from '../state/store';
import { mockUtils } from '../utils/mockUtils';

store.init(ScenarioType.innsynUtenOppgaver);

export const handlers = [
    http.all('https://cdn.nav.no/*', () => passthrough()),
    http.all('https://*.api.sanity.io/*', () => passthrough()),
    http.all('https://widget.uxsignals.com/*', () => passthrough()),
    http.get(`**/oppslag/soker`, () => HttpResponse.json(store.get().søker)),

    http.get('**/oppgave/hent/alle', () => {
        const oppgaver = store.get().oppgaver;
        return HttpResponse.json(oppgaver);
    }),

    http.get('**/aktivitetspenger/soknad/tilgjengelig', () => HttpResponse.json(store.get().tilgangsinfo)),

    http.post('**/aktivitetspenger/oppgavebekreftelse/innsending', async ({ request }) => {
        const text = await request.text();
        try {
            const parsed: aktivitetspenger.AktivitetspengerOppgavebekreftelse = JSON.parse(text);
            mockUtils.setOppgavebekreftelse(parsed.oppgave.oppgaveReferanse, parsed);
        } catch (e) {
            // eslint-disable-next-line no-console
            console.error(e);
        }
        return new HttpResponse(null, { status: 200 });
    }),

    http.get('**/dato/dagens', () => HttpResponse.json({ dato: getDagensDatoIOslo() })),

    http.post('**/aktivitetspenger/inntektsrapportering/innsending', async ({ request }) => {
        const text = await request.text();
        const parsed = JSON.parse(text);
        mockUtils.setRapportertInntekt(parsed.oppgaveReferanse, parsed);
        return new HttpResponse(null, { status: 200 });
    }),
];
