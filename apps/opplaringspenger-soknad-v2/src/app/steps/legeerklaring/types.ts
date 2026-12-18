import { VedleggType } from '@app/types/Soknadsdata';
import type { UploadedFile, YesOrNo } from '@sif/rhf';
import type { StepFormValues } from '@sif/soknad-app';

export enum LegeerklæringFormFields {
    vedlegg = 'vedlegg',
    skalEttersendeVedlegg = 'skalEttersendeVedlegg',
    vedleggSomSkalEttersendes = 'vedleggSomSkalEttersendes',
}

export { VedleggType };

export interface LegeerklæringFormValues extends StepFormValues {
    [LegeerklæringFormFields.vedlegg]: UploadedFile[];
    [LegeerklæringFormFields.skalEttersendeVedlegg]?: YesOrNo;
    [LegeerklæringFormFields.vedleggSomSkalEttersendes]?: VedleggType[];
}
