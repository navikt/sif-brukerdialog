import type { ÅrsakBarnetManglerIdentitet, RelasjonTilBarnet } from '@app/types/Soknadsdata';
import type { UploadedFile } from '@sif/rhf';
import type { StepFormValues } from '@sif/soknad-app';
import { ANNET_BARN } from '@sif/soknad-forms';

export { ANNET_BARN };

export interface OmBarnetFormValues extends StepFormValues {
    barnetSøknadenGjelder?: string;
    barnetsFødselsdato?: string;
    barnetsFødselsnummer?: string;
    barnetHarIkkeFnr?: boolean;
    årsakManglerIdentitetsnummer?: ÅrsakBarnetManglerIdentitet;
    barnetsNavn?: string;
    relasjonTilBarnet?: RelasjonTilBarnet;
    relasjonTilBarnetBeskrivelse?: string;
    fødselsattest?: UploadedFile[];
}
