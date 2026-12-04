import { SøknadStepId } from '@app/types/SoknadStepId';

import { PlaceholderSteg } from './PlaceholderSteg';

export const OmsorgstilbudSteg = () => <PlaceholderSteg stepId={SøknadStepId.OMSORGSTILBUD} />;
export const NattevåkOgBeredskapSteg = () => <PlaceholderSteg stepId={SøknadStepId.NATTEVÅK_OG_BEREDSKAP} />;
export const MedlemskapSteg = () => <PlaceholderSteg stepId={SøknadStepId.MEDLEMSKAP} />;
export const LegeerklæringSteg = () => <PlaceholderSteg stepId={SøknadStepId.LEGEERKLÆRING} />;
