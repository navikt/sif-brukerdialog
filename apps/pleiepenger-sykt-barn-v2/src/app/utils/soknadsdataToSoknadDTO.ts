import type { Søker } from '@sif/api/k9-brukerdialog-prosessering';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { durationIsZero, durationToISODuration } from '@sif/utils';

import { skalViseArbeidstid } from '../steps/arbeidstid/arbeidstidStegUtils';
import { skalViseNattevåkOgBeredskap } from '../steps/omsorgstilbud/omsorgstilbudStegUtils';
import type { OmsorgstilbudSøknadsdata } from '../types/OmsorgstilbudSoknadsdata';
import type { Søknadsdata } from '../types/Soknadsdata';
import { SøknadStepId } from '../types/SoknadStepId';
import { arbeidssituasjonToSoknadDTO } from './arbeidssituasjonToSoknadDTO';
import { legeerklæringToSoknadDTO } from './legeerklæringToSoknadDTO';
import { medlemskapToSoknadDTO } from './medlemskapToSoknadDTO';
import { omBarnetToSøknadDTO } from './omBarnetToSoknadDTO';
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

const omsorgstilbudToSoknadDTO = (
    data: OmsorgstilbudSøknadsdata,
): pleiepengerSyktBarnSoknad.Omsorgstilbud => {
    if (data.erLiktHverUke) {
        const fasteDager = data.fasteDager;
        return {
            erLiktHverUke: true,
            svarFortid: data.svarFortid,
            svarFremtid: data.svarFremtid,
            ukedager: fasteDager
                ? {
                      mandag:
                          fasteDager.monday && !durationIsZero(fasteDager.monday)
                              ? durationToISODuration(fasteDager.monday)
                              : undefined,
                      tirsdag:
                          fasteDager.tuesday && !durationIsZero(fasteDager.tuesday)
                              ? durationToISODuration(fasteDager.tuesday)
                              : undefined,
                      onsdag:
                          fasteDager.wednesday && !durationIsZero(fasteDager.wednesday)
                              ? durationToISODuration(fasteDager.wednesday)
                              : undefined,
                      torsdag:
                          fasteDager.thursday && !durationIsZero(fasteDager.thursday)
                              ? durationToISODuration(fasteDager.thursday)
                              : undefined,
                      fredag:
                          fasteDager.friday && !durationIsZero(fasteDager.friday)
                              ? durationToISODuration(fasteDager.friday)
                              : undefined,
                  }
                : undefined,
        };
    }

    if (data.erLiktHverUke === false) {
        return {
            erLiktHverUke: false,
            svarFortid: data.svarFortid,
            svarFremtid: data.svarFremtid,
            enkeltdager: Object.entries(data.enkeltdager ?? {})
                .filter(([, duration]) => !durationIsZero(duration))
                .sort(([datoA], [datoB]) => datoA.localeCompare(datoB))
                .map(([dato, duration]) => ({ dato, tid: durationToISODuration(duration) })),
        };
    }

    return {
        svarFortid: data.svarFortid,
        svarFremtid: data.svarFremtid,
    };
};

const getDataBruktTilUtledning = (søknadsdata: Søknadsdata): DataBruktTilUtledning => {
    const arbeidssituasjon = søknadsdata[SøknadStepId.ARBEIDSSITUASJON];
    if (!arbeidssituasjon) {
        return {};
    }

    return {
        arbeidsforholdAvsluttetFørSøknadsperiode: arbeidssituasjon.arbeidsgivere
            // V1 beholder alle oppslåtte forhold unntatt forhold som uttrykkelig er avsluttet før perioden.
            .filter(
                (forhold) => !(forhold.erAnsatt === false && forhold.sluttetFørSøknadsperiode === true),
            )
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

export const søknadsdataToSøknadDTO = ({
    søker,
    søknadsdata,
    språk,
}: Params): SøknadDTOUtenBekreftelse | undefined => {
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
        ...arbeidssituasjonToSoknadDTO(
            arbeidssituasjon,
            språk,
            søknadsdata[SøknadStepId.ARBEIDSTID],
        ),
        omsorgstilbud: omsorgstilbudToSoknadDTO(omsorgstilbud),
        nattevåk: nattevåkOgBeredskap?.nattevåk,
        beredskap: nattevåkOgBeredskap?.beredskap,
        ...medlemskapToSoknadDTO(medlemskap),
        ...legeerklæringToSoknadDTO(legeerklæring),
        dataBruktTilUtledningAnnetData: JSON.stringify(getDataBruktTilUtledning(søknadsdata)),
    };
};
