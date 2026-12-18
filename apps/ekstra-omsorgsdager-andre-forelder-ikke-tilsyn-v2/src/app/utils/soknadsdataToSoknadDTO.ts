import type { RegistrertBarn, Søker } from '@sif/api/k9-brukerdialog-prosessering';
import { formatName } from '@sif/utils';

import type { SøknadApiData } from '../types/SoknadApiData';
import type { Søknadsdata } from '../types/Soknadsdata';
import { SøknadStepId } from '../types/SoknadStepId';

interface Params {
    søker: Søker;
    registrerteBarn: RegistrertBarn[];
    søknadsdata: Søknadsdata;
    språk: string;
}

export const søknadsdataToSøknadDTO = ({
    søker,
    registrerteBarn,
    søknadsdata,
    språk,
}: Params): Omit<SøknadApiData, 'harBekreftetOpplysninger'> | undefined => {
    const omAnnenForelder = søknadsdata[SøknadStepId.OM_ANNEN_FORELDER];
    const situasjon = søknadsdata[SøknadStepId.ANNEN_FORELDERS_SITUASJON];
    const omBarna = søknadsdata[SøknadStepId.OM_BARNA];
    if (!omAnnenForelder || !situasjon || !omBarna) {
        return undefined;
    }

    const barn = [
        ...omBarna.andreBarn.map((barnet) => ({
            navn: barnet.navn,
            norskIdentifikator: barnet.fnr,
        })),
        ...registrerteBarn.map((barnet) => ({
            navn: formatName(barnet),
            aktørId: barnet.aktørId,
        })),
    ];
    if (barn.length === 0) {
        return undefined;
    }

    return {
        id: omAnnenForelder.søknadId,
        språk,
        søkerNorskIdent: søker.fødselsnummer,
        harForståttRettigheterOgPlikter: søknadsdata.harForståttRettigheterOgPlikter === true,
        annenForelder: {
            navn: omAnnenForelder.navn,
            fnr: omAnnenForelder.fnr,
            situasjon: situasjon.situasjon,
            periodeFraOgMed: situasjon.periodeFraOgMed,
            ...('situasjonBeskrivelse' in situasjon ? { situasjonBeskrivelse: situasjon.situasjonBeskrivelse } : {}),
            ...('periodeTilOgMed' in situasjon
                ? { periodeTilOgMed: situasjon.periodeTilOgMed }
                : { periodeOver6Måneder: situasjon.periodeOver6Måneder }),
        },
        barn,
    };
};
