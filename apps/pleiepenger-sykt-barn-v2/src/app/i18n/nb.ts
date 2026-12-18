import { kvitteringPageMessages_nb } from '../pages/kvittering/i18n/nb';
import { velkommenPageMessages_nb } from '../pages/velkommen/i18n/nb';
import { arbeidssituasjonMessages_nb } from '../steps/arbeidssituasjon/i18n/nb';
import { arbeidstidMessages_nb } from '../steps/arbeidstid/i18n/nb';
import { legeerklæringStegMessages_nb } from '../steps/legeerklæring/i18n/nb';
import { medlemskapMessages_nb } from '../steps/medlemskap/i18n/nb';
import { nattevåkOgBeredskapMessages_nb } from '../steps/nattevåk-og-beredskap/i18n/nb';
import { omsorgstilbudMessages_nb } from '../steps/omsorgstilbud/i18n/nb';
import { omBarnetMessages_nb } from '../steps/opplysninger-om-barnet/i18n/nb';
import { oppsummeringStegMessages_nb } from '../steps/oppsummering/i18n/nb';
import { søknadsperiodeMessages_nb } from '../steps/søknadsperiode/i18n/nb';

export const appMessages_nb = {
    ...kvitteringPageMessages_nb,
    ...velkommenPageMessages_nb,
    ...arbeidssituasjonMessages_nb,
    ...arbeidstidMessages_nb,
    ...legeerklæringStegMessages_nb,
    ...medlemskapMessages_nb,
    ...nattevåkOgBeredskapMessages_nb,
    ...omBarnetMessages_nb,
    ...omsorgstilbudMessages_nb,
    ...oppsummeringStegMessages_nb,
    ...søknadsperiodeMessages_nb,
    'application.title': 'Søknad om pleiepenger for sykt barn',
    'page.unavailable.info':
        'Den digitale pleiepengesøknaden er dessverre ikke tilgjengelig akkurat nå. Vi jobber med saken, slik at du kan søke digitalt. Frem til vi får fikset dette, kan du fylle ut vårt <Papirskjema>papirskjema for pleiepenger sykt barn</Papirskjema>.',
    'page.unavailable.beklagelse': 'Vi beklager.',
    'page.velkommen.guide.ingress': 'Velkommen til søknad om pleiepenger for sykt barn.',
    'page.velkommen.guide.tekst.1':
        'Denne søknaden er for deg som må være borte fra jobb for å ta vare på et barn, eller en person over 18 år, som på grunn av sykdom trenger pleie og omsorg hele tiden.',
    'page.velkommen.guide.tekst.2':
        'Når søknaden gjelder et barn, må barnet ha vært til behandling/utredning i sykehus, eller en annen spesialisthelsetjeneste. Gjelder søknaden en person over 18 år, må personen være utviklingshemmet og svært alvorlig syk.',
    'step.opplysninger-om-barnet.title': 'Barn',
    'step.søknadsperiode.title': 'Perioden med pleiepenger',
    'step.arbeidssituasjon.title': 'Arbeidssituasjonen din',
    'step.arbeidstid.title': 'Jobb i søknadsperioden',
    'step.omsorgstilbud.title': 'Omsorgstilbud i søknadsperioden',
    'step.nattevåkOgBeredskap.title': 'Nattevåk og beredskap',
    'step.medlemskap.title': 'Medlemskap',
    'step.legeerklaering.title': 'Last opp legeerklæring',
    'step.oppsummering.title': 'Oppsummering',
};
