import { OmBarnetSøknadsdata } from '@app/types/OmBarnetSoknadsdata';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { formatName } from '@sif/utils';

type OmBarnetDTO = Pick<
    pleiepengerSyktBarnSoknad.PleiepengerSyktBarnSøknad,
    'barn' | 'barnRelasjon' | 'barnRelasjonBeskrivelse' | 'fødselsattestVedleggUrls'
>;

export const omBarnetToSøknadDTO = (data: OmBarnetSøknadsdata) => {
    if (data.type === 'registrertBarn') {
        const { aktørId, fødselsdato } = data.registrertBarn;
        return {
            barn: { aktørId, fødselsdato, navn: formatName(data.registrertBarn) },
            fødselsattestVedleggUrls: [],
        } satisfies OmBarnetDTO;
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
    } satisfies OmBarnetDTO;
};
