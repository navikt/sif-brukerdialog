import { SøknadStepId } from '@app/types/SoknadStepId';

import { PlaceholderSteg } from './PlaceholderSteg';

export const MedlemskapSteg = () => <PlaceholderSteg stepId={SøknadStepId.MEDLEMSKAP} />;
export const LegeerklæringSteg = () => <PlaceholderSteg stepId={SøknadStepId.LEGEERKLÆRING} />;
