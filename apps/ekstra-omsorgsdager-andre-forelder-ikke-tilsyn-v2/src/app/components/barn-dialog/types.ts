import type { AnnetBarn } from '@app/types/Soknadsdata';

export type BarnFormValues = Partial<Pick<AnnetBarn, 'fnr' | 'navn'>>;
