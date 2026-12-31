import type { UtenlandskNæringDTO } from '@sif/api/k9-brukerdialog-prosessering';
import { getCountryName } from '@sif/utils';

import type { UtenlandskNæring } from './types';

export const utenlandskNæringToDto = (næring: UtenlandskNæring, locale: string): UtenlandskNæringDTO => ({
    fraOgMed: næring.fraOgMed,
    tilOgMed: næring.tilOgMed,
    land: { landkode: næring.land, landnavn: getCountryName(næring.land, locale) },
    navnPåVirksomheten: næring.navnPåVirksomheten,
    næringstype: næring.næringstype,
    organisasjonsnummer: næring.identifikasjonsnummer,
});
