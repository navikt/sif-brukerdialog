import type { AleneomsorgTidspunkt } from '@app/types/Soknadsdata';

export interface TidspunktForAleneomsorgFormValues {
    aleneomsorgTidspunkt: Record<string, AleneomsorgTidspunkt>;
}

export interface BarnMedAleneomsorg {
    id: string;
    navn: string;
}
