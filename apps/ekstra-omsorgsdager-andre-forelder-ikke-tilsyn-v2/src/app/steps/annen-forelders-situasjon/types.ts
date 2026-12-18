import type { AnnenForelderSituasjon } from '@app/types/Soknadsdata';
import type { YesOrNo } from '@sif/rhf';

export interface AnnenForeldersSituasjonFormValues {
    situasjon?: AnnenForelderSituasjon;
    situasjonBeskrivelse?: string;
    periodeFom?: string;
    periodeTom?: string;
    vetIkkeTom?: boolean;
    periodeMerEnn6Maneder?: YesOrNo;
}
