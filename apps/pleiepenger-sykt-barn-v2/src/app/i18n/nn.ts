import { kvitteringPageMessages_nn } from '../pages/kvittering/i18n/nn';
import { velkommenPageMessages_nn } from '../pages/velkommen/i18n/nn';
import { arbeidssituasjonMessages_nn } from '../steps/arbeidssituasjon/i18n/nn';
import { arbeidstidMessages_nn } from '../steps/arbeidstid/i18n/nn';
import { legeerklæringStegMessages_nn } from '../steps/legeerklæring/i18n/nn';
import { medlemskapMessages_nn } from '../steps/medlemskap/i18n/nn';
import { nattevåkOgBeredskapMessages_nn } from '../steps/nattevåk-og-beredskap/i18n/nn';
import { omsorgstilbudMessages_nn } from '../steps/omsorgstilbud/i18n/nn';
import { omBarnetMessages_nn } from '../steps/opplysninger-om-barnet/i18n/nn';
import { oppsummeringStegMessages_nn } from '../steps/oppsummering/i18n/nn';
import { søknadsperiodeMessages_nn } from '../steps/søknadsperiode/i18n/nn';
import { appMessages_nb } from './nb';

export const appMessages_nn: Record<keyof typeof appMessages_nb, string> = {
    ...kvitteringPageMessages_nn,
    ...velkommenPageMessages_nn,
    ...arbeidssituasjonMessages_nn,
    ...arbeidstidMessages_nn,
    ...legeerklæringStegMessages_nn,
    ...medlemskapMessages_nn,
    ...nattevåkOgBeredskapMessages_nn,
    ...omBarnetMessages_nn,
    ...omsorgstilbudMessages_nn,
    ...oppsummeringStegMessages_nn,
    ...søknadsperiodeMessages_nn,
    'application.title': 'Søknad om pleiepengar for sjukt barn',
    'page.unavailable.info':
        'Den digitale pleiepengesøknaden er dessverre ikkje tilgjengeleg akkurat no. Me jobbar med saka, slik at du kan søkje digitalt. Fram til me får fiksa dette, kan du fylle ut vårt <Papirskjema>papirskjema for pleiepengar sjukt barn</Papirskjema>.',
    'page.unavailable.beklagelse': 'Me beklagar.',
    'page.velkommen.guide.ingress': 'Velkomen til søknad om pleiepengar for sjukt barn.',
    'page.velkommen.guide.tekst.1':
        'Denne søknaden er for deg som må vere borte frå jobb for å ta vare på eit barn, eller ein person over 18 år, som på grunn av sjukdom treng pleie og omsorg heile tida.',
    'page.velkommen.guide.tekst.2':
        'Når søknaden gjeld eit barn, må barnet ha vore til behandling/utgreiing på sjukehus, eller i ein annan spesialisthelseteneste. Gjeld søknaden ein person over 18 år, må personen vere utviklingshemma og svært alvorleg sjuk.',
    'step.opplysninger-om-barnet.title': 'Barn',
    'step.søknadsperiode.title': 'Perioden med pleiepengar',
    'step.arbeidssituasjon.title': 'Arbeidssituasjonen din',
    'step.arbeidstid.title': 'Jobb i søknadsperioden',
    'step.omsorgstilbud.title': 'Omsorgstilbod i søknadsperioden',
    'step.nattevåkOgBeredskap.title': 'Nattvake og beredskap',
    'step.medlemskap.title': 'Medlemskap',
    'step.legeerklaering.title': 'Last opp legeerklæring',
    'step.oppsummering.title': 'Oppsummering',
};
