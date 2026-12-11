import type { YesOrNo } from '@sif/rhf';

export interface NattevåkOgBeredskapFormValues {
    harNattevåk?: YesOrNo;
    harNattevåk_ekstrainfo?: string;
    harBeredskap?: YesOrNo;
    harBeredskap_ekstrainfo?: string;
}
