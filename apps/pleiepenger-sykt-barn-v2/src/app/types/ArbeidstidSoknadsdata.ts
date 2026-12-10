import type { ISODate, ISODuration } from '@sif/utils';

export type ArbeidsukeSøknadsdata = {
    fraOgMed: ISODate;
    tilOgMed: ISODate;
    timer: ISODuration;
};

export type RedusertArbeidSøknadsdata =
    | {
          type: 'TIMER_I_SNITT_PER_UKE';
          timerISnittPerUke: ISODuration;
      }
    | {
          type: 'ULIKE_UKER_TIMER';
          arbeidsuker: ArbeidsukeSøknadsdata[];
      };

export type ArbeidIPeriodeSøknadsdata =
    | {
          type: 'ARBEIDER_IKKE' | 'ARBEIDER_VANLIG';
      }
    | {
          type: 'ARBEIDER_REDUSERT';
          redusertArbeid: RedusertArbeidSøknadsdata;
      };

export type ArbeidstidSøknadsdata = {
    arbeidsgivere: Array<{
        arbeidsgiverId: string;
        arbeidIPeriode: ArbeidIPeriodeSøknadsdata;
    }>;
    frilans?: ArbeidIPeriodeSøknadsdata;
    selvstendig?: ArbeidIPeriodeSøknadsdata;
};
