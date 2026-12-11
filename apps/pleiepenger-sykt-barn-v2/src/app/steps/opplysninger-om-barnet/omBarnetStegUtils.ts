import { OmBarnetSøknadsdata } from '@app/types/OmBarnetSoknadsdata';
import { getVedleggApiUrl, RegistrertBarn } from '@sif/api/k9-brukerdialog-prosessering';
import { ANNET_BARN, isUploadedVedlegg, toPersistedVedlegg, toUploadedFile } from '@sif/soknad-forms';
import { isISODate } from '@sif/utils';

import { OmBarnetFormValues } from './types';

export const toOmBarnetFormValues = (data?: OmBarnetSøknadsdata): OmBarnetFormValues => {
    if (!data) {
        return {};
    }
    if (data.type === 'registrertBarn') {
        return { barnetSøknadenGjelder: data.registrertBarn.aktørId };
    }

    const felles = {
        barnetSøknadenGjelder: ANNET_BARN,
        barnetsNavn: data.barnetsNavn,
        relasjonTilBarnet: data.relasjonTilBarnet,
        relasjonTilBarnetBeskrivelse: data.relasjonTilBarnetBeskrivelse,
    };

    return data.type === 'annetBarn'
        ? { ...felles, barnetHarIkkeFnr: false, barnetsFødselsnummer: data.barnetsFødselsnummer }
        : {
              ...felles,
              barnetHarIkkeFnr: true,
              barnetsFødselsdato: data.barnetsFødselsdato,
              årsakManglerIdentitetsnummer: data.årsakManglerIdentitetsnummer,
              fødselsattest: data.fødselsattest.map(toUploadedFile),
          };
};

export const toOmBarnetSøknadsdata = (
    values: OmBarnetFormValues,
    registrerteBarn: RegistrertBarn[],
): OmBarnetSøknadsdata | undefined => {
    if (registrerteBarn.length > 0 && values.barnetSøknadenGjelder !== ANNET_BARN) {
        const registrertBarn = registrerteBarn.find((barn) => barn.aktørId === values.barnetSøknadenGjelder);
        return registrertBarn ? { type: 'registrertBarn', registrertBarn } : undefined;
    }

    const { barnetsNavn, relasjonTilBarnet } = values;
    if (!barnetsNavn || !relasjonTilBarnet) {
        return undefined;
    }
    if (relasjonTilBarnet === 'ANNET' && !values.relasjonTilBarnetBeskrivelse) {
        return undefined;
    }

    const felles = {
        barnetsNavn,
        relasjonTilBarnet,
        relasjonTilBarnetBeskrivelse: relasjonTilBarnet === 'ANNET' ? values.relasjonTilBarnetBeskrivelse : undefined,
    };

    if (!values.barnetHarIkkeFnr) {
        return values.barnetsFødselsnummer
            ? { ...felles, type: 'annetBarn', barnetsFødselsnummer: values.barnetsFødselsnummer }
            : undefined;
    }

    const { barnetsFødselsdato, årsakManglerIdentitetsnummer } = values;
    if (!isISODate(barnetsFødselsdato) || !årsakManglerIdentitetsnummer) {
        return undefined;
    }

    return {
        ...felles,
        type: 'annetBarnUtenFnr',
        barnetsFødselsdato,
        årsakManglerIdentitetsnummer,
        fødselsattest:
            årsakManglerIdentitetsnummer === 'BARNET_BOR_I_UTLANDET'
                ? (values.fødselsattest ?? [])
                      .filter(isUploadedVedlegg)
                      .map((file) => toPersistedVedlegg(file, getVedleggApiUrl(file.info.id)))
                : [],
    };
};
