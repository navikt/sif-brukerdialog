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
    '@sifSoknadUi.noAccess.title': 'Ingen tilgang',
    '@sifSoknadUi.noAccess.description': 'Du har ikkje tilgang til denne sida.',
    '@sifSoknadUi.applicationUnavailable.title': 'Søknaden er dessverre ikkje tilgjengeleg',
    '@sifSoknadUi.applicationUnavailable.description': 'Me jobbar så raskt me kan med å få den tilgjengeleg.',
};
