import { ArbeidssituasjonSøknadsdata } from './ArbeidssituasjonSoknadsdata';
import { ArbeidstidSøknadsdata } from './ArbeidstidSoknadsdata';
import { OmBarnetSøknadsdata } from './OmBarnetSoknadsdata';
import { OmsorgstilbudSøknadsdata } from './OmsorgstilbudSoknadsdata';
import { SøknadStepId } from './SoknadStepId';
import { TidsromSøknadsdata } from './TidsromSoknadsdata';

export type PlaceholderSøknadsdata = Record<string, never>;

export type Søknadsdata = {
    harForståttRettigheterOgPlikter?: boolean;
    [SøknadStepId.OPPLYSNINGER_OM_BARNET]?: OmBarnetSøknadsdata;
    [SøknadStepId.TIDSROM]?: TidsromSøknadsdata;
    [SøknadStepId.ARBEIDSSITUASJON]?: ArbeidssituasjonSøknadsdata;
    [SøknadStepId.ARBEIDSTID]?: ArbeidstidSøknadsdata;
    [SøknadStepId.OMSORGSTILBUD]?: OmsorgstilbudSøknadsdata;
    [SøknadStepId.NATTEVÅK_OG_BEREDSKAP]?: PlaceholderSøknadsdata;
    [SøknadStepId.MEDLEMSKAP]?: PlaceholderSøknadsdata;
    [SøknadStepId.LEGEERKLÆRING]?: PlaceholderSøknadsdata;
    [SøknadStepId.OPPSUMMERING]?: never;
};
