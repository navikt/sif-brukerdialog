import type { AnnetBarn } from '@sif/soknad-forms';
import type { ISODate } from '@sif/utils';

import { SøknadStepId } from './SoknadStepId';

export enum TidspunktForAleneomsorg {
    SISTE_2_ÅRENE = 'SISTE_2_ÅRENE',
    TIDLIGERE = 'TIDLIGERE',
}

export interface AleneomsorgTidspunkt {
    tidspunktForAleneomsorg?: TidspunktForAleneomsorg;
    dato?: ISODate;
}

/** Steget kan bare fullføres når søker ikke har avtale om delt fast bosted. */
export interface OmOmsorgenForBarnSøknadsdata {
    annetBarn: AnnetBarn[];
    harAleneomsorgFor: string[];
}

export interface TidspunktForAleneomsorgSøknadsdata {
    aleneomsorgTidspunkt: Record<string, AleneomsorgTidspunkt>;
}

export type Søknadsdata = {
    harForståttRettigheterOgPlikter?: boolean;
    [SøknadStepId.OM_OMSORGEN_FOR_BARN]?: OmOmsorgenForBarnSøknadsdata;
    [SøknadStepId.TIDSPUNKT_FOR_ALENEOMSORG]?: TidspunktForAleneomsorgSøknadsdata;
    [SøknadStepId.OPPSUMMERING]?: never;
};
