import type { ISODate } from '@sif/utils';

import { SøknadStepId } from './SoknadStepId';

export enum AnnenForelderSituasjon {
    SYKDOM = 'SYKDOM',
    INNLAGT_I_HELSEINSTITUSJON = 'INNLAGT_I_HELSEINSTITUSJON',
    FENGSEL = 'FENGSEL',
    UTØVER_VERNEPLIKT = 'UTØVER_VERNEPLIKT',
    ANNET = 'ANNET',
}

export interface AnnetBarn {
    id: string;
    fnr: string;
    navn: string;
}

export interface OmAnnenForelderSøknadsdata {
    søknadId: string;
    navn: string;
    fnr: string;
}

interface AnnenForelderSituasjonSøknadsdataBase {
    situasjon: AnnenForelderSituasjon;
    periodeFraOgMed: ISODate;
}

export interface AnnenForelderSituasjonMedSluttdatoSøknadsdata extends AnnenForelderSituasjonSøknadsdataBase {
    periodeTilOgMed: ISODate;
}

export interface AnnenForelderSituasjonMedUkjentSluttdatoSøknadsdata extends AnnenForelderSituasjonSøknadsdataBase {
    periodeOver6Måneder: boolean;
}

export type AnnenForelderSituasjonSøknadsdata =
    | (AnnenForelderSituasjonMedSluttdatoSøknadsdata & {
          situasjon: AnnenForelderSituasjon.SYKDOM | AnnenForelderSituasjon.ANNET;
          situasjonBeskrivelse: string;
      })
    | (AnnenForelderSituasjonMedUkjentSluttdatoSøknadsdata & {
          situasjon: AnnenForelderSituasjon.SYKDOM | AnnenForelderSituasjon.ANNET;
          situasjonBeskrivelse: string;
      })
    | (AnnenForelderSituasjonMedSluttdatoSøknadsdata & {
          situasjon: AnnenForelderSituasjon.INNLAGT_I_HELSEINSTITUSJON;
      })
    | (AnnenForelderSituasjonMedUkjentSluttdatoSøknadsdata & {
          situasjon: AnnenForelderSituasjon.INNLAGT_I_HELSEINSTITUSJON;
      })
    | (AnnenForelderSituasjonMedSluttdatoSøknadsdata & {
          situasjon: AnnenForelderSituasjon.FENGSEL | AnnenForelderSituasjon.UTØVER_VERNEPLIKT;
      });

export interface OmBarnaSøknadsdata {
    andreBarn: AnnetBarn[];
}

export type Søknadsdata = {
    harForståttRettigheterOgPlikter?: boolean;
    [SøknadStepId.OM_ANNEN_FORELDER]?: OmAnnenForelderSøknadsdata;
    [SøknadStepId.ANNEN_FORELDERS_SITUASJON]?: AnnenForelderSituasjonSøknadsdata;
    [SøknadStepId.OM_BARNA]?: OmBarnaSøknadsdata;
    [SøknadStepId.OPPSUMMERING]?: never;
};
