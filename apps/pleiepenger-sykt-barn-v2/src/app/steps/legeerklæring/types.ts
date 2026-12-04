import { UploadedFile } from '@sif/rhf';
import { StepFormValues } from '@sif/soknad-app';

export interface LegeerklæringFormValues extends StepFormValues {
    vedlegg?: UploadedFile[];
}
