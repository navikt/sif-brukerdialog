import { OmBarnetSøknadsdata } from '@app/types/OmBarnetSoknadsdata';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { formatName } from '@sif/utils';

export const omBarnetToSøknadDTO = (
    data: OmBarnetSøknadsdata,
): Pick<
    pleiepengerSyktBarnSoknad.PleiepengerSyktBarnSøknad,
    'barn' | 'barnRelasjon' | 'barnRelasjonBeskrivelse' | 'fødselsattestVedleggUrls'
> => {
    if (data.type === 'registrertBarn') {
        const { aktørId, fødselsdato } = data.registrertBarn;
        return {
            barn: { aktørId, fødselsdato, navn: formatName(data.registrertBarn) },
            fødselsattestVedleggUrls: [],
        };
    }

    return {
        barn:
            data.type === 'annetBarn'
                ? { navn: data.barnetsNavn, fødselsnummer: data.barnetsFødselsnummer }
                : {
                      navn: data.barnetsNavn,
                      fødselsdato: data.barnetsFødselsdato,
                      årsakManglerIdentitetsnummer: data.årsakManglerIdentitetsnummer,
                  },
        barnRelasjon: data.relasjonTilBarnet,
        barnRelasjonBeskrivelse: data.relasjonTilBarnetBeskrivelse,
        fødselsattestVedleggUrls:
            data.type === 'annetBarnUtenFnr' ? data.fødselsattest.map((vedlegg) => vedlegg.backendUrl) : [],
    };
};
