import type { Søker } from '@sif/api/k9-brukerdialog-prosessering';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';

import { skalViseArbeidstid } from '../steps/arbeidstid/arbeidstidStegUtils';
import { skalViseNattevåkOgBeredskap } from '../steps/omsorgstilbud/omsorgstilbudStegUtils';
import type { Søknadsdata } from '../types/Soknadsdata';
import { SøknadStepId } from '../types/SoknadStepId';
import { arbeidssituasjonToSoknadDTO } from './arbeidssituasjonToSoknadDTO';
import { legeerklæringToSoknadDTO } from './legeerklæringToSoknadDTO';
import { medlemskapToSoknadDTO } from './medlemskapToSoknadDTO';
import { omBarnetToSøknadDTO } from './omBarnetToSoknadDTO';
import { omsorgstilbudToSoknadDTO } from './omsorgstilbudToSoknadDTO';
import { tidsromToSoknadDTO } from './tidsromToSoknadDTO';

const API_DATA_VERSJON = 'Søknad-1.2.1';

interface DataBruktTilUtledning {
    arbeidsforholdAvsluttetFørSøknadsperiode?: Array<{
        erAnsatt: false;
        sluttetFørSøknadsdato: true;
        navn?: string;
        orgnr?: string;
    }>;
}

type SøknadDTOUtenBekreftelse = Omit<
    pleiepengerSyktBarnSoknad.PleiepengerSyktBarnSøknadWritable,
    'harBekreftetOpplysninger'
>;

const getDataBruktTilUtledning = (søknadsdata: Søknadsdata): DataBruktTilUtledning => {
    const arbeidssituasjon = søknadsdata[SøknadStepId.ARBEIDSSITUASJON];
    if (!arbeidssituasjon) {
        return {};
    }

    return {
        arbeidsforholdAvsluttetFørSøknadsperiode: arbeidssituasjon.arbeidsgivere
            // V1 beholder alle oppslåtte forhold unntatt forhold som uttrykkelig er avsluttet før perioden.
            .filter((forhold) => !(forhold.erAnsatt === false && forhold.sluttetFørSøknadsperiode === true))
            .map((forhold) => ({
                erAnsatt: false,
                sluttetFørSøknadsdato: true,
                navn: forhold.navn,
                orgnr: forhold.organisasjonsnummer,
            })),
    };
};

interface Params {
    søker: Søker;
    søknadsdata: Søknadsdata;
    språk: 'nb' | 'nn';
}

export const søknadsdataToSøknadDTO = ({ søker, søknadsdata, språk }: Params): SøknadDTOUtenBekreftelse | undefined => {
    const omBarnet = søknadsdata[SøknadStepId.OPPLYSNINGER_OM_BARNET];
    const tidsrom = søknadsdata[SøknadStepId.TIDSROM];
    const arbeidssituasjon = søknadsdata[SøknadStepId.ARBEIDSSITUASJON];
    const omsorgstilbud = søknadsdata[SøknadStepId.OMSORGSTILBUD];
    const medlemskap = søknadsdata[SøknadStepId.MEDLEMSKAP];
    const legeerklæring = søknadsdata[SøknadStepId.LEGEERKLÆRING];
    const nattevåkOgBeredskap = søknadsdata[SøknadStepId.NATTEVÅK_OG_BEREDSKAP];

    if (!omBarnet || !tidsrom || !arbeidssituasjon || !omsorgstilbud || !medlemskap || !legeerklæring) {
        return undefined;
    }
    if (
        (skalViseArbeidstid(søknadsdata) && !søknadsdata[SøknadStepId.ARBEIDSTID]) ||
        (skalViseNattevåkOgBeredskap(søknadsdata) && !nattevåkOgBeredskap)
    ) {
        return undefined;
    }

    return {
        apiDataVersjon: API_DATA_VERSJON,
        søkerNorskIdent: søker.fødselsnummer,
        språk,
        harForståttRettigheterOgPlikter: søknadsdata.harForståttRettigheterOgPlikter === true,
        ...omBarnetToSøknadDTO(omBarnet),
        ...tidsromToSoknadDTO(tidsrom, språk),
        ...arbeidssituasjonToSoknadDTO(arbeidssituasjon, språk, søknadsdata[SøknadStepId.ARBEIDSTID]),
        omsorgstilbud: omsorgstilbudToSoknadDTO(omsorgstilbud),
        nattevåk: nattevåkOgBeredskap?.nattevåk,
        beredskap: nattevåkOgBeredskap?.beredskap,
        ...medlemskapToSoknadDTO(medlemskap),
        ...legeerklæringToSoknadDTO(legeerklæring),
        dataBruktTilUtledningAnnetData: JSON.stringify(getDataBruktTilUtledning(søknadsdata)),
    };
};
