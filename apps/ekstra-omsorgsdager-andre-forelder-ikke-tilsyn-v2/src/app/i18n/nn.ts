import { barnMessages_nn } from '../components/barn-dialog/nn';
import { kvitteringMessages_nn } from '../pages/kvittering/i18n/nn';
import { velkommenPageMessages_nn } from '../pages/velkommen/i18n/nn';
import { annenForelderenSituasjonMessages_nn } from '../steps/annen-forelders-situasjon/i18n/nn';
import { omAnnenForelderStegMessages_nn } from '../steps/om-annen-forelder/i18n/nn';
import { omBarnaMessages_nn } from '../steps/om-barna/i18n/nn';
import { oppsummeringMessages_nn } from '../steps/oppsummering/i18n/nn';
import { appMessages_nb } from './nb';

export const appMessages_nn: Record<keyof typeof appMessages_nb, string> = {
    ...velkommenPageMessages_nn,
    ...kvitteringMessages_nn,
    ...omAnnenForelderStegMessages_nn,
    ...annenForelderenSituasjonMessages_nn,
    ...omBarnaMessages_nn,
    ...barnMessages_nn,
    ...oppsummeringMessages_nn,
    'application.title': 'Søknad om ekstra omsorgsdagar når den andre forelderen ikkje kan ha tilsyn med barn',
    'step.om-annen-forelder.title': 'Om den andre forelderen',
    'step.annen-forelders-situasjon.title': 'Den andre forelderen sin situasjon',
    'step.om-barna.title': 'Om barn',
    'step.oppsummering.title': 'Oppsummering',
    'resetMellomlagring.text.1': 'Dersom feilen vedvarar, kan du prøve å starte på nytt med eit tomt skjema.',
    'resetMellomlagring.startPåNytt': 'Start på nytt',
    'apiDataValidation.undefined': 'Det oppstod ein feil ved visning av sida.',
};
