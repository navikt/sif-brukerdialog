import { OmBarnetSøknadsdata } from './OmBarnetSoknadsdata';
import { SøknadStepId } from './SoknadStepId';
import { TidsromSøknadsdata } from './TidsromSoknadsdata';

export type PlaceholderSøknadsdata = Record<string, never>;

export type Søknadsdata = {
    harForståttRettigheterOgPlikter?: boolean;
    [SøknadStepId.OPPLYSNINGER_OM_BARNET]?: OmBarnetSøknadsdata;
    [SøknadStepId.TIDSROM]?: TidsromSøknadsdata;
    [SøknadStepId.ARBEIDSSITUASJON]?: PlaceholderSøknadsdata;
    [SøknadStepId.ARBEIDSTID]?: PlaceholderSøknadsdata;
    [SøknadStepId.OMSORGSTILBUD]?: PlaceholderSøknadsdata;
    [SøknadStepId.NATTEVÅK_OG_BEREDSKAP]?: PlaceholderSøknadsdata;
    [SøknadStepId.MEDLEMSKAP]?: PlaceholderSøknadsdata;
    [SøknadStepId.LEGEERKLÆRING]?: PlaceholderSøknadsdata;
    [SøknadStepId.OPPSUMMERING]?: never;
};
