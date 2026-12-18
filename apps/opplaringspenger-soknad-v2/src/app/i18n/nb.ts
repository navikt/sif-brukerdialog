import { arbeidssituasjonStegMessages_nb } from '../steps/arbeidssituasjon/i18n/nb';
import { arbeidstidStegMessages_nb } from '../steps/arbeidstid/i18n/nb';
import { kursStegMessages_nb } from '../steps/kurs/messages';
import { legeerklaeringStegMessages_nb } from '../steps/legeerklaring/i18n/nb';
import { medlemskapStegMessages_nb } from '../steps/medlemskap/i18n/nb';
import { omBarnetStegMessages_nb } from '../steps/om-barnet/i18n/nb';
import { oppsummeringStegMessages_nb } from '../steps/oppsummering/i18n/nb';

export const appMessages_nb = {
    ...omBarnetStegMessages_nb,
    ...medlemskapStegMessages_nb,
    ...legeerklaeringStegMessages_nb,
    ...kursStegMessages_nb,
    ...arbeidssituasjonStegMessages_nb,
    ...arbeidstidStegMessages_nb,
    ...oppsummeringStegMessages_nb,
    'application.title': 'Søknad om opplæringspenger',
    'step.om-barnet.title': 'Om barnet',
    'step.medlemskap.title': 'Medlemskap i folketrygden',
    'step.legeerklaring.title': 'Dokumentasjon på nødvendig opplæring',
    'step.kurs.title': 'Om opplæringen',
    'step.arbeidssituasjon.title': 'Din arbeidssituasjon',
    'step.arbeidstid.title': 'Fravær i søknadsperioden',
    'step.oppsummering.title': 'Oppsummering',
    'page.velkommen.guide.ingress': 'Velkommen til søknad om opplæringspenger.',
    'page.velkommen.guide.tekst.1':
        'Denne søknaden er for deg som må være borte fra jobb på grunn av opplæring som er nødvendig for å kunne ta deg av et barn med langvarig sykdom eller funksjonshemning.',
    'page.velkommen.guide.tekst.2': 'Du kan lese <Lenke>mer om opplæringspenger her</Lenke>.',
    'page.velkommen.omSøknaden.tittel': 'Om søknaden',
    'page.velkommen.omSøknaden.1': 'Du får veiledning underveis i søknaden om hva du skal fylle ut, og hvordan.',
    'page.velkommen.omSøknaden.2':
        'Vi tar vare på svarene dine i 72 timer. Så, hvis du innenfor den tiden for eksempel vil ta en pause eller blir automatisk logget ut, fortsetter du der du var når du kommer tilbake.',
    'page.velkommen.omSøknaden.3':
        'Du må svare på alle spørsmålene for å kunne gå videre. Hvis du mangler etterspurt dokumentasjon, kan du ettersende det så snart du kan.',
    'page.velkommen.omSøknaden.4': 'Om hvordan vi innhenter opplysninger om deg',
    'personopplysninger.1': 'Slik behandler Nav personopplysningene dine',
    'personopplysninger.2':
        'Vi innhenter og mottar opplysninger om deg for å behandle saken din. Det er nødvendig for at du skal få riktig tjeneste.',
    'personopplysninger.3': 'Hvilke opplysninger innhenter vi?',
    'personopplysninger.4':
        'Opplysningene vi innhenter, kommer enten fra deg, arbeidsgiver eller fra offentlige registre:',
    'personopplysninger.4.1': 'opplysninger om helsen til den du skal søke opplæringspenger for',
    'personopplysninger.4.2': 'arbeidsforholdene dine og inntekten din hos arbeidsgivere du har fravær fra',
    'personopplysninger.4.3': 'ytelser du mottar fra Nav',
    'personopplysninger.4.4': 'tilknytningen din til Norge',
    'personopplysninger.4.5':
        'trygdeordninger du kan ha rett til i andre land. Vi kan også sende opplysninger om deg til trygdemyndigheter i andre land',
    'personopplysninger.5':
        'Vi lagrer opplysningene vi får inn om barnet du søker opplæringspenger for. Dette gjør vi for å kunne gjenbruke opplysningene hvis andre omsorgspersoner søker opplæringspenger for samme barn.',
    'personopplysninger.6':
        'Du har rett til innsyn i saken din. Vil du vite mer om hvordan Nav behandler personopplysninger? Se <Lenke>nav.no/personvern</Lenke>.',
    'kvittering.tittel': 'Vi har mottatt søknad om opplæringspenger',
    'kvittering.info.tittel': 'Hva skjer videre nå?',
    'kvittering.info.1':
        'Vi starter behandlingen av søknaden din når vi har mottatt all nødvendig dokumentasjon. Vi kontakter deg hvis vi trenger flere opplysninger.',
    'kvittering.info.2':
        'Når søknaden er ferdig behandlet får du et svar fra oss på <MinSideLenke>Min side</MinSideLenke>. Du kan sjekke <SaksbehandlingstidLenke>saksbehandlingstiden her</SaksbehandlingstidLenke>.',
};
