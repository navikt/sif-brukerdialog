import { Søker } from '@sif/api/k9-brukerdialog-prosessering';
import { dateToISODate } from '@sif/utils';

import { SøknadApiData } from '../types/SoknadApiData';
import { Søknadsdata } from '../types/Soknadsdata';
import { SøknadStepId } from '../types/SoknadStepId';
import { inkluderDeltBostedStep } from './deltBostedUtils';

interface Params {
    søker: Søker;
    søknadsdata: Søknadsdata;
    språk: string;
}

export const søknadsdataToSøknadDTO = ({
    søker,
    søknadsdata,
    språk,
}: Params): Omit<SøknadApiData, 'harBekreftetOpplysninger'> | undefined => {
    const omBarnet = søknadsdata[SøknadStepId.OM_BARNET];
    const legeerklæring = søknadsdata[SøknadStepId.LEGEERKLÆRING]?.vedlegg.map((vedlegg) => vedlegg.backendUrl) ?? [];
    const samværsavtale =
        søknadsdata[SøknadStepId.DELT_BOSTED]?.samværsavtale.map((vedlegg) => vedlegg.backendUrl) ?? [];

    if (!omBarnet) {
        return undefined;
    }

    let barn: SøknadApiData['barn'];
    let relasjonTilBarnet: SøknadApiData['relasjonTilBarnet'];

    if (omBarnet.type === 'registrertBarn') {
        const rb = omBarnet.registrertBarn;
        barn = {
            aktørId: rb.aktørId,
            navn: [rb.fornavn, rb.mellomnavn, rb.etternavn].filter(Boolean).join(' '),
            fødselsdato: dateToISODate(rb.fødselsdato),
        };
    } else {
        barn = {
            navn: omBarnet.barnetsNavn,
            norskIdentifikator: omBarnet.barnetsFødselsnummer,
            fødselsdato: dateToISODate(omBarnet.barnetsFødselsdato),
        };
        relasjonTilBarnet = omBarnet.søkersRelasjonTilBarnet;
    }

    return {
        språk,
        barn,
        legeerklæring,
        samværsavtale: inkluderDeltBostedStep(omBarnet) ? samværsavtale : undefined,
        relasjonTilBarnet,
        kroniskEllerFunksjonshemming: omBarnet.kroniskEllerFunksjonshemming,
        søkerNorskIdent: søker.fødselsnummer,
        harForståttRettigheterOgPlikter: søknadsdata.harForståttRettigheterOgPlikter === true,
        sammeAdresse: omBarnet.sammeAdresse,
        høyereRisikoForFravær: omBarnet.høyereRisikoForFravær,
        høyereRisikoForFraværBeskrivelse: omBarnet.høyereRisikoForFraværBeskrivelse,
    };
};
