import { SøknadStepId } from '@app/types/SoknadStepId';

import { PlaceholderSteg } from './PlaceholderSteg';

export const OpplysningerOmBarnetSteg = () => <PlaceholderSteg stepId={SøknadStepId.OPPLYSNINGER_OM_BARNET} />;
export const TidsromSteg = () => <PlaceholderSteg stepId={SøknadStepId.TIDSROM} />;
export const ArbeidssituasjonSteg = () => <PlaceholderSteg stepId={SøknadStepId.ARBEIDSSITUASJON} />;
export const ArbeidstidSteg = () => <PlaceholderSteg stepId={SøknadStepId.ARBEIDSTID} />;
export const OmsorgstilbudSteg = () => <PlaceholderSteg stepId={SøknadStepId.OMSORGSTILBUD} />;
export const NattevåkOgBeredskapSteg = () => <PlaceholderSteg stepId={SøknadStepId.NATTEVÅK_OG_BEREDSKAP} />;
export const MedlemskapSteg = () => <PlaceholderSteg stepId={SøknadStepId.MEDLEMSKAP} />;
export const LegeerklæringSteg = () => <PlaceholderSteg stepId={SøknadStepId.LEGEERKLÆRING} />;
