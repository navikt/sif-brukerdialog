import type { OmBarnetSøknadsdata } from '@app/types/Soknadsdata';
import { getVedleggApiUrl, type RegistrertBarn } from '@sif/api/k9-brukerdialog-prosessering';
import { ANNET_BARN, isUploadedVedlegg, toPersistedVedlegg, toUploadedFile } from '@sif/soknad-forms';
import { getDagensDatoIOslo, isISODate } from '@sif/utils';

import type { OmBarnetFormValues } from './types';

export const toOmBarnetFormValues = (søknadsdata?: OmBarnetSøknadsdata): Partial<OmBarnetFormValues> => {
    if (!søknadsdata) {
        return {};
    }

    if (søknadsdata.type === 'registrerteBarn') {
        return {
            barnetSøknadenGjelder: søknadsdata.registrertBarn.aktørId,
        };
    }

    const felles = {
        barnetSøknadenGjelder: ANNET_BARN,
        barnetsNavn: søknadsdata.barnetsNavn,
        barnetsFødselsdato: søknadsdata.barnetsFødselsdato,
        relasjonTilBarnet: søknadsdata.relasjonTilBarnet,
        relasjonTilBarnetBeskrivelse:
            søknadsdata.relasjonTilBarnet === 'ANNET' ? søknadsdata.relasjonTilBarnetBeskrivelse : undefined,
    };

    if (søknadsdata.type === 'annetBarn') {
        return {
            ...felles,
            barnetHarIkkeFnr: false,
            barnetsFødselsnummer: søknadsdata.barnetsFødselsnummer,
        };
    }

    return {
        ...felles,
        barnetHarIkkeFnr: true,
        årsakManglerIdentitetsnummer: søknadsdata.årsakManglerIdentitetsnummer,
        fødselsattest: søknadsdata.fødselsattest.map(toUploadedFile),
    };
};

export const toOmBarnetSøknadsdata = (
    values: Partial<OmBarnetFormValues>,
    registrerteBarn: RegistrertBarn[],
): OmBarnetSøknadsdata | undefined => {
    const søknadenGjelderAnnetBarn = values.barnetSøknadenGjelder === ANNET_BARN || registrerteBarn.length === 0;

    if (!søknadenGjelderAnnetBarn) {
        const registrertBarn = registrerteBarn.find((barn) => barn.aktørId === values.barnetSøknadenGjelder);
        return registrertBarn ? { type: 'registrerteBarn', registrertBarn } : undefined;
    }

    const { barnetsFødselsdato, barnetsNavn, relasjonTilBarnet } = values;
    if (!barnetsNavn || !relasjonTilBarnet || !isISODate(barnetsFødselsdato)) {
        return undefined;
    }

    const relasjon = {
        relasjonTilBarnet,
        relasjonTilBarnetBeskrivelse: relasjonTilBarnet === 'ANNET' ? values.relasjonTilBarnetBeskrivelse : undefined,
    };

    if (!values.barnetHarIkkeFnr) {
        return values.barnetsFødselsnummer
            ? {
                  type: 'annetBarn',
                  barnetsNavn,
                  barnetsFødselsdato,
                  barnetsFødselsnummer: values.barnetsFødselsnummer,
                  ...relasjon,
              }
            : undefined;
    }

    if (!values.årsakManglerIdentitetsnummer) {
        return undefined;
    }

    return {
        type: 'annetBarnUtenFnr',
        barnetsNavn,
        barnetsFødselsdato,
        årsakManglerIdentitetsnummer: values.årsakManglerIdentitetsnummer,
        ...relasjon,
        fødselsattest:
            values.årsakManglerIdentitetsnummer === 'BARNET_BOR_I_UTLANDET'
                ? (values.fødselsattest ?? [])
                      .filter(isUploadedVedlegg)
                      .map((file) => toPersistedVedlegg(file, getVedleggApiUrl(file.info.id)))
                : [],
    };
};

export const getBarnetsAlder = (fødselsdato?: string): number | undefined => {
    if (!isISODate(fødselsdato)) {
        return undefined;
    }

    const today = getDagensDatoIOslo();
    const birthYear = Number(fødselsdato.slice(0, 4));
    const todayYear = Number(today.slice(0, 4));
    const hasNotHadBirthday = today.slice(5) < fødselsdato.slice(5);

    return todayYear - birthYear - (hasNotHadBirthday ? 1 : 0);
};
