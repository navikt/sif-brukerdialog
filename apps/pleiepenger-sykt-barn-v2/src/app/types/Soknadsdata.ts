import { ArbeidssituasjonSøknadsdata } from './ArbeidssituasjonSoknadsdata';
import { ArbeidstidSøknadsdata } from './ArbeidstidSoknadsdata';
import { LegeerklæringSøknadsdata } from './LegeerklæringSoknadsdata';
import { MedlemskapSøknadsdata } from './MedlemskapSoknadsdata';
import { NattevåkOgBeredskapSøknadsdata } from './NattevåkOgBeredskapSoknadsdata';
import { OmBarnetSøknadsdata } from './OmBarnetSoknadsdata';
import { OmsorgstilbudSøknadsdata } from './OmsorgstilbudSoknadsdata';
import { SøknadStepId } from './SoknadStepId';
import { TidsromSøknadsdata } from './TidsromSoknadsdata';

export type Søknadsdata = {
    harForståttRettigheterOgPlikter?: boolean;
    [SøknadStepId.OPPLYSNINGER_OM_BARNET]?: OmBarnetSøknadsdata;
    [SøknadStepId.TIDSROM]?: TidsromSøknadsdata;
    [SøknadStepId.ARBEIDSSITUASJON]?: ArbeidssituasjonSøknadsdata;
    [SøknadStepId.ARBEIDSTID]?: ArbeidstidSøknadsdata;
    [SøknadStepId.OMSORGSTILBUD]?: OmsorgstilbudSøknadsdata;
    [SøknadStepId.NATTEVÅK_OG_BEREDSKAP]?: NattevåkOgBeredskapSøknadsdata;
    [SøknadStepId.MEDLEMSKAP]?: MedlemskapSøknadsdata;
    [SøknadStepId.LEGEERKLÆRING]?: LegeerklæringSøknadsdata;
    [SøknadStepId.OPPSUMMERING]?: never;
};
