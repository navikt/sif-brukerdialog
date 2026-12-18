import { ÅrsakManglerIdentitetsnummer, BarnRelasjon } from '@app/types/OmBarnetSoknadsdata';
import { UploadedFile } from '@sif/rhf';
import { StepFormValues } from '@sif/soknad-app';

export interface OmBarnetFormValues extends StepFormValues {
    barnetSøknadenGjelder?: string;
    barnetsFødselsnummer?: string;
    barnetHarIkkeFnr?: boolean;
    årsakManglerIdentitetsnummer?: ÅrsakManglerIdentitetsnummer;
    barnetsNavn?: string;
    barnetsFødselsdato?: string;
    relasjonTilBarnet?: BarnRelasjon;
    relasjonTilBarnetBeskrivelse?: string;
    fødselsattest?: UploadedFile[];
}
