import { RegistrertBarn } from '@sif/api/k9-brukerdialog-prosessering';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { PersistedVedlegg } from '@sif/soknad-forms';
import { ISODate } from '@sif/utils';

export type BarnRelasjon = NonNullable<pleiepengerSyktBarnSoknad.PleiepengerSyktBarnSøknad['barnRelasjon']>;
export type ÅrsakManglerIdentitetsnummer = NonNullable<
    pleiepengerSyktBarnSoknad.BarnDetaljer['årsakManglerIdentitetsnummer']
>;

type RelasjonTilBarnet = {
    relasjonTilBarnet: BarnRelasjon;
    relasjonTilBarnetBeskrivelse?: string;
};

export type OmBarnetSøknadsdata =
    | { type: 'registrertBarn'; registrertBarn: RegistrertBarn }
    | (RelasjonTilBarnet & {
          type: 'annetBarn';
          barnetsNavn: string;
          barnetsFødselsnummer: string;
      })
    | (RelasjonTilBarnet & {
          type: 'annetBarnUtenFnr';
          barnetsNavn: string;
          barnetsFødselsdato: ISODate;
          årsakManglerIdentitetsnummer: ÅrsakManglerIdentitetsnummer;
          fødselsattest: PersistedVedlegg[];
      });
