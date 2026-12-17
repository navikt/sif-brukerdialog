import { errorPageMessages_nb } from './nb';

export const errorPageMessages_nn: Record<keyof typeof errorPageMessages_nb, string> = {
    '@sifSoknadUi.errorPage.documentTitle': 'Noko gjekk gale',
    '@sifSoknadUi.initialDataError.title': 'Noko gjekk gale',
    '@sifSoknadUi.initialDataError.description':
        'Vi klarte dessverre ikkje å hente informasjonen me treng for å starte søknaden. Prøv å laste sida på nytt. Dersom feilen held fram, prøv igjen litt seinare.',
    '@sifSoknadUi.mellomlagringError.title': 'Det oppstod ein feil',
    '@sifSoknadUi.mellomlagringError.description':
        'Dersom feilen vedvarar, kan du prøve å starte på nytt med eit tomt skjema.',
    '@sifSoknadUi.mellomlagringError.startPåNytt': 'Start på nytt',
    '@sifSoknadUi.mellomlagringError.slettingFeilet':
        'Beklagar, her har det dessverre skjedd ein feil. Dersom feilen held fram, prøv igjen litt seinare.',
    '@sifSoknadUi.ingenTilgang.tittel': 'Ingen tilgang',
    '@sifSoknadUi.ingenTilgang.beskrivelse': 'Du har ikkje tilgang til denne sida.',
    '@sifSoknadUi.ingenTilgang.under18.papirsøknadBeskrivelse':
        'Du har ikkje tilgang til denne sida. Dersom du er under 18 år, må ein av foreldra dine eller ein føresett skrive under på søknaden saman med deg. Du må derfor fylle ut søknaden på papir og sende han i posten.',
    '@sifSoknadUi.ingenTilgang.under18.kontaktBeskrivelse':
        'Du har ikkje tilgang til denne sida. Dersom du er under 18 år, må ein av foreldra dine eller ein føresett skrive under på søknaden saman med deg. Ta <KontaktOssLink>kontakt med oss</KontaktOssLink> for meir informasjon.',
    '@sifSoknadUi.ingenTilgang.under18.papirsøknadLenke': 'Her kan du laste ned papirsøknaden',
    '@sifSoknadUi.applicationUnavailable.title': 'Søknaden er dessverre ikkje tilgjengeleg',
    '@sifSoknadUi.applicationUnavailable.description': 'Me jobbar så raskt me kan med å få den tilgjengeleg.',
    '@sifSoknadUi.applicationUnavailable.pageTitle': 'Tenesta er ikkje tilgjengeleg',
    '@sifSoknadUi.fallbackErrorPage.title': 'Beklagar, noko gjekk gale.',
    '@sifSoknadUi.fallbackErrorPage.description':
        'Ein teknisk feil gjer at sida er utilgjengeleg. Dette skuldast ikkje noko du gjorde.',
    '@sifSoknadUi.fallbackErrorPage.tryIntro': 'Du kan prøve å',
    '@sifSoknadUi.fallbackErrorPage.waitAndReload': 'vente nokre minutt og laste sida på nytt',
    '@sifSoknadUi.fallbackErrorPage.goBack': 'gå tilbake til førre side',
    '@sifSoknadUi.fallbackErrorPage.contactIntro': 'Dersom problemet varer ved, kan du',
    '@sifSoknadUi.fallbackErrorPage.contactLink': 'kontakte oss (opnast i ny fane)',
    '@sifSoknadUi.fallbackErrorPage.errorId': 'Feil-id: {feilId}',
};
