import { arbeidssituasjonStegMessages_nn } from '../steps/arbeidssituasjon/i18n/nn';
import { arbeidstidStegMessages_nn } from '../steps/arbeidstid/i18n/nn';
import { kursStegMessages_nn } from '../steps/kurs/messages';
import { legeerklaeringStegMessages_nn } from '../steps/legeerklaring/i18n/nn';
import { medlemskapStegMessages_nn } from '../steps/medlemskap/i18n/nn';
import { omBarnetStegMessages_nn } from '../steps/om-barnet/i18n/nn';
import { oppsummeringStegMessages_nn } from '../steps/oppsummering/i18n/nn';
import { appMessages_nb } from './nb';

export const appMessages_nn: Record<keyof typeof appMessages_nb, string> = {
    ...omBarnetStegMessages_nn,
    ...medlemskapStegMessages_nn,
    ...legeerklaeringStegMessages_nn,
    ...kursStegMessages_nn,
    ...arbeidssituasjonStegMessages_nn,
    ...arbeidstidStegMessages_nn,
    ...oppsummeringStegMessages_nn,
    'application.title': 'Søknad om opplæringspengar',
    'step.om-barnet.title': 'Om barnet',
    'step.medlemskap.title': 'Medlemskap i folketrygda',
    'step.legeerklaring.title': 'Dokumentasjon på naudsynt opplæring',
    'step.kurs.title': 'Om opplæringa',
    'step.arbeidssituasjon.title': 'Arbeidssituasjonen din',
    'step.arbeidstid.title': 'Fråvær i søknadsperioden',
    'step.oppsummering.title': 'Oppsummering',
    'page.velkommen.guide.ingress': 'Velkomen til søknad om opplæringspengar.',
    'page.velkommen.guide.tekst.1':
        'Denne søknaden er for deg som må vere borte frå jobb på grunn av opplæring som er nødvendig for å kunne ta deg av eit barn med langvarig sjukdom eller funksjonshemming.',
    'page.velkommen.guide.tekst.2': 'Du kan lese <Lenke>meir om opplæringspengar her</Lenke>.',
    'page.velkommen.omSøknaden.tittel': 'Om søknaden',
    'page.velkommen.omSøknaden.1': 'Du får rettleiing undervegs i søknaden om kva du skal fylle ut, og korleis.',
    'page.velkommen.omSøknaden.2':
        'Me tek vare på svara dine i 72 timar. Så, om du innanfor den tida til dømes vil ta ein pause eller blir automatisk logga ut, fortset du der du var når du kjem tilbake.',
    'page.velkommen.omSøknaden.3':
        'Du må svare på alle spørsmåla for å kunne gå vidare. Om du manglar etterspurd dokumentasjon, kan du ettersende det så snart du kan.',
    'page.velkommen.omSøknaden.4': 'Om korleis me hentar opplysningar om deg',
    'personopplysninger.1': 'Slik behandlar Nav personopplysningane dine',
    'personopplysninger.2':
        'Me hentar inn og mottar opplysningar om deg for å behandle saka di. Det er nødvendig for at du skal få riktig teneste.',
    'personopplysninger.3': 'Kva for opplysningar hentar me inn?',
    'personopplysninger.4':
        'Opplysningane vi innhentar, kjem anten frå deg, arbeidsgjevar eller frå offentlege register:',
    'personopplysninger.4.1': 'opplysningar om helsa til den du skal søkje opplæringspengar for',
    'personopplysninger.4.2': 'arbeidsforholda dine og inntekta di hos arbeidsgjevarar du har fråvær frå',
    'personopplysninger.4.3': 'ytingar du mottar frå Nav',
    'personopplysninger.4.4': 'tilknytinga di til Noreg',
    'personopplysninger.4.5':
        'trygdeordningar du kan ha rett til i andre land. Me kan også sende opplysningar om deg til trygdemyndigheiter i andre land.',
    'personopplysninger.5':
        'Me lagrar opplysningane me får inn om barnet du søkjer opplæringspengar for. Dette gjer me for å kunne bruke opplysningane om att viss andre omsorgspersonar søkjer opplæringspengar for same barn.',
    'personopplysninger.6':
        'Du har rett til innsyn i saka di. Vil du vite meir om korleis Nav behandlar personopplysningar? Sjå <Lenke>nav.no/personvern</Lenke>.',
    'kvittering.tittel': 'Vi har motteke søknad om opplæringspengar',
    'kvittering.info.tittel': 'Kva skjer vidare no?',
    'kvittering.info.1':
        'Vi startar behandlinga av søknaden din når vi har motteke all naudsynt dokumentasjon. Vi kontaktar deg dersom vi treng fleire opplysningar.',
    'kvittering.info.2':
        'Når søknaden er ferdig behandla får du eit svar frå oss på <MinSideLenke>Min side</MinSideLenke>. Du kan sjekke <SaksbehandlingstidLenke>saksbehandlingstida her</SaksbehandlingstidLenke>.',
};
