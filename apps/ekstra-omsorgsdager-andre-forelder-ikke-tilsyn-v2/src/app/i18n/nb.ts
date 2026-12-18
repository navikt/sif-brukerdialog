import { barnMessages_nb } from '../components/barn-dialog/nb';
import { kvitteringMessages_nb } from '../pages/kvittering/i18n/nb';
import { velkommenPageMessages_nb } from '../pages/velkommen/i18n/nb';
import { annenForelderenSituasjonMessages_nb } from '../steps/annen-forelders-situasjon/i18n/nb';
import { omAnnenForelderStegMessages_nb } from '../steps/om-annen-forelder/i18n/nb';
import { omBarnaMessages_nb } from '../steps/om-barna/i18n/nb';
import { oppsummeringMessages_nb } from '../steps/oppsummering/i18n/nb';

export const appMessages_nb = {
    ...velkommenPageMessages_nb,
    ...kvitteringMessages_nb,
    ...omAnnenForelderStegMessages_nb,
    ...annenForelderenSituasjonMessages_nb,
    ...omBarnaMessages_nb,
    ...barnMessages_nb,
    ...oppsummeringMessages_nb,
    'application.title': 'Søknad om ekstra omsorgsdager når den andre forelderen ikke kan ha tilsyn med barn',
    'step.om-annen-forelder.title': 'Om den andre forelderen',
    'step.annen-forelders-situasjon.title': 'Den andre forelderens situasjon',
    'step.om-barna.title': 'Om barn',
    'step.oppsummering.title': 'Oppsummering',
    'resetMellomlagring.text.1': 'Dersom feilen vedvarer, kan du prøve å starte på nytt med et tomt skjema.',
    'resetMellomlagring.startPåNytt': 'Start på nytt',
    'apiDataValidation.undefined': 'Det oppstod en feil ved visningen av siden.',
};
