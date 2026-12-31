import type { Søker } from '@sif/api/k9-brukerdialog-prosessering';
import type { opplaeringspenger } from '@sif/k9-brukerdialog-prosessering-api';
import {
    ferieuttakToDto,
    medlemskapToDto,
    opptjeningUtlandToDto,
    utenlandskNæringToDto,
    virksomhetToDto,
} from '@sif/soknad-forms';
import {
    decimalDurationToISODuration,
    durationToDecimalDuration,
    formatName,
    isISODate,
    type ISODate,
    type ISODuration,
    ISODurationToDuration,
} from '@sif/utils';

import { getArbeidstidsdatoer } from '../steps/arbeidstid/arbeidstidStegUtils';
import type { SøknadApiData } from '../types/SoknadApiData';
import {
    type ArbeidIPeriodeSøknadsdata,
    type ArbeidssituasjonSøknadsdata,
    type ArbeidstidSøknadsdata,
    JobberIPeriodeSvar,
    type KursSøknadsdata,
    type OmBarnetSøknadsdata,
    type Periode,
    type Søknadsdata,
} from '../types/Soknadsdata';
import { SøknadStepId } from '../types/SoknadStepId';

interface Params {
    søker: Søker;
    søknadsdata: Søknadsdata;
    språk: string;
}

const harUgyldigPeriode = ({ fraOgMed, tilOgMed }: Periode): boolean => !isISODate(fraOgMed) || !isISODate(tilOgMed);

const harGyldigeKursdatoer = ({
    søknadsperiode,
    søknadsdatoer,
    kursperioder,
    kursdager,
    reisedager,
    ferieuttakIPerioden: ferie,
    utenlandsoppholdIPerioden: utenlandsopphold,
}: KursSøknadsdata): boolean =>
    !harUgyldigPeriode(søknadsperiode) &&
    søknadsdatoer.every((dato) => isISODate(dato)) &&
    !kursperioder.some(harUgyldigPeriode) &&
    kursdager.every(({ dato }) => isISODate(dato)) &&
    (!reisedager.reiserUtenforKursdager || reisedager.reisedager.every(({ dato }) => isISODate(dato))) &&
    (!ferie?.skalTaUtFerieIPerioden || ferie.ferieuttak.every(({ from, to }) => isISODate(from) && isISODate(to))) &&
    (!utenlandsopphold?.skalOppholdeSegIUtlandetIPerioden ||
        !utenlandsopphold.utenlandsopphold.some(harUgyldigPeriode));

const getFravær = (data: ArbeidIPeriodeSøknadsdata, dato: ISODate, jobberNormaltTimer: number): string => {
    switch (data.jobberIPerioden) {
        case JobberIPeriodeSvar.heltFravær:
            return decimalDurationToISODuration(jobberNormaltTimer / 5);
        case JobberIPeriodeSvar.somVanlig:
            return 'PT0H0M';
        case JobberIPeriodeSvar.redusert:
            return data.enkeltdager[dato] ?? 'PT0H0M';
    }
};

/** Mangler arbeidstid (ikke ansatt i perioden), sendes helt fravær med 0 timer, som i v1. */
const toArbeidsforhold = (
    arbeidIPeriode: ArbeidIPeriodeSøknadsdata | undefined,
    jobberNormaltTimer: ISODuration,
    søknadsdatoer: ISODate[],
): opplaeringspenger.ArbeidsforholdOlp => {
    const timer = durationToDecimalDuration(ISODurationToDuration(jobberNormaltTimer));
    return {
        jobberNormaltTimer: timer,
        arbeidIPeriode: {
            jobberIPerioden: arbeidIPeriode?.jobberIPerioden ?? JobberIPeriodeSvar.heltFravær,
            enkeltdager: [],
            enkeltdagerFravær: søknadsdatoer.map((dato) => ({
                dato,
                tid: arbeidIPeriode ? getFravær(arbeidIPeriode, dato, timer) : 'PT0H0M',
            })),
        },
    };
};

const toBarn = (barn: OmBarnetSøknadsdata): opplaeringspenger.BarnDetaljer => {
    if (barn.type === 'registrerteBarn') {
        return {
            aktørId: barn.registrertBarn.aktørId,
            navn: formatName(barn.registrertBarn),
            fødselsdato: barn.registrertBarn.fødselsdato,
        };
    }
    const base = {
        navn: barn.barnetsNavn,
        fødselsdato: barn.barnetsFødselsdato,
        relasjonTilBarnet: barn.relasjonTilBarnet,
        relasjonTilBarnetBeskrivelse:
            barn.relasjonTilBarnet === 'ANNET' ? barn.relasjonTilBarnetBeskrivelse : undefined,
    };
    return barn.type === 'annetBarn'
        ? { ...base, norskIdentifikator: barn.barnetsFødselsnummer }
        : {
              ...base,
              årsakManglerIdentitetsnummer: barn.årsakManglerIdentitetsnummer,
              fødselsattestVedleggUrls: barn.fødselsattest.map(({ backendUrl }) => backendUrl),
          };
};

const toKursDto = (
    kursData: KursSøknadsdata,
):
    | Pick<SøknadApiData, 'fraOgMed' | 'tilOgMed' | 'kurs' | 'ferieuttakIPerioden' | 'utenlandsoppholdIPerioden'>
    | undefined => {
    if (!harGyldigeKursdatoer(kursData)) {
        return undefined;
    }

    const {
        enkeltdagEllerPeriode,
        reisedager,
        ferieuttakIPerioden: ferie,
        utenlandsoppholdIPerioden: utenlandsopphold,
    } = kursData;
    const kursvalg =
        enkeltdagEllerPeriode === 'PERIODE'
            ? {
                  kursperioder: kursData.kursperioder.map(({ fraOgMed, tilOgMed }) => `${fraOgMed}/${tilOgMed}`),
                  kursdager: [],
                  reise: reisedager.reiserUtenforKursdager
                      ? {
                            reiserUtenforKursdager: true,
                            reisedager: reisedager.reisedager.map(({ dato }) => dato),
                            reisedagerBeskrivelse: reisedager.reisedagerBeskrivelse,
                        }
                      : { reiserUtenforKursdager: false },
              }
            : {
                  kursperioder: [],
                  kursdager:
                      enkeltdagEllerPeriode === 'ENKELTDAG' ? kursData.kursdager.map(({ dato }) => ({ dato })) : [],
                  reise: undefined,
              };

    return {
        fraOgMed: kursData.søknadsperiode.fraOgMed,
        tilOgMed: kursData.søknadsperiode.tilOgMed,
        kurs: {
            enkeltdagEllerPeriode,
            kursholder: {
                navn: kursData.kursholder,
                uuid: kursData.institusjonUuid,
            },
            ...kursvalg,
        },
        ferieuttakIPerioden: ferie && {
            skalTaUtFerieIPerioden: ferie.skalTaUtFerieIPerioden,
            ferieuttak: ferie.skalTaUtFerieIPerioden ? ferieuttakToDto(ferie.ferieuttak) : [],
        },
        utenlandsoppholdIPerioden: utenlandsopphold && {
            skalOppholdeSegIUtlandetIPerioden: utenlandsopphold.skalOppholdeSegIUtlandetIPerioden,
            opphold: utenlandsopphold.skalOppholdeSegIUtlandetIPerioden
                ? utenlandsopphold.utenlandsopphold.map(({ fraOgMed, tilOgMed, landkode, landnavn }) => ({
                      fraOgMed,
                      tilOgMed,
                      landkode,
                      landnavn,
                      isValid: true,
                  }))
                : [],
        },
    };
};

const toArbeidDto = (
    arbeidData: ArbeidssituasjonSøknadsdata,
    arbeidstidData: ArbeidstidSøknadsdata | undefined,
    søknadsdatoer: ISODate[],
    språk: 'nb' | 'nn',
) => {
    const arbeidstidsdatoer = getArbeidstidsdatoer(søknadsdatoer);
    const arbeidsgivere = Object.entries(arbeidData.arbeidsgivere ?? {}).map(
        ([id, forhold]): opplaeringspenger.ArbeidsgiverOlpWritable => ({
            navn: forhold.arbeidsgiver.navn,
            organisasjonsnummer: forhold.arbeidsgiver.organisasjonsnummer,
            erAnsatt: forhold.erAnsattISøknadsperiode,
            arbeidsforhold: toArbeidsforhold(
                forhold.erAnsattISøknadsperiode ? arbeidstidData?.arbeidsgivere?.[id]?.arbeidIPeriode : undefined,
                forhold.jobberNormaltTimer,
                arbeidstidsdatoer,
            ),
        }),
    );

    const frilansData = arbeidData.frilans;
    // Som v1: frilans som har sluttet, sendes bare når arbeidstid er oppgitt.
    const skalSendeFrilans =
        frilansData.type === 'pågående' ||
        (frilansData.type === 'sluttetISøknadsperiode' && arbeidstidData?.frilans !== undefined);
    const frilans: opplaeringspenger.FrilansOlp | undefined = skalSendeFrilans
        ? {
              harHattInntektSomFrilanser: true,
              jobberFortsattSomFrilans: frilansData.type === 'pågående',
              startdato: frilansData.startdato,
              sluttdato: frilansData.type === 'sluttetISøknadsperiode' ? frilansData.sluttdato : undefined,
              arbeidsforhold: toArbeidsforhold(
                  arbeidstidData?.frilans,
                  frilansData.jobberNormaltTimer,
                  arbeidstidsdatoer,
              ),
          }
        : undefined;

    const selvstendig = arbeidData.selvstendig;
    if (frilans && (!isISODate(frilans.startdato) || (frilans.sluttdato && !isISODate(frilans.sluttdato)))) {
        return undefined;
    }

    if (
        selvstendig.type === 'erSN' &&
        (!isISODate(selvstendig.virksomhet.fom) ||
            (selvstendig.virksomhet.tom && !isISODate(selvstendig.virksomhet.tom)))
    ) {
        return undefined;
    }

    const selvstendigNæringsdrivende: opplaeringspenger.SelvstendigNæringsdrivendeOlpWritable | undefined =
        selvstendig.type === 'erSN'
            ? {
                  virksomhet: virksomhetToDto(selvstendig.virksomhet, selvstendig.harFlereVirksomheter, språk),
                  arbeidsforhold: toArbeidsforhold(
                      arbeidstidData?.selvstendig,
                      selvstendig.jobberNormaltTimer,
                      arbeidstidsdatoer,
                  ),
              }
            : undefined;

    const opptjeningIUtlandet: opplaeringspenger.OpptjeningIUtlandet[] =
        arbeidData.opptjeningUtland.type === 'harOpptjeningUtland'
            ? arbeidData.opptjeningUtland.opptjeningUtland.map((item) => opptjeningUtlandToDto(item, språk))
            : [];

    const utenlandskNæring: opplaeringspenger.UtenlandskNæring[] =
        arbeidData.utenlandskNæring.type === 'harUtenlandskNæring'
            ? arbeidData.utenlandskNæring.utenlandskNæring.map((item) => utenlandskNæringToDto(item, språk))
            : [];

    if (
        opptjeningIUtlandet.some(harUgyldigPeriode) ||
        utenlandskNæring.some(({ fraOgMed, tilOgMed }) => !isISODate(fraOgMed) || (tilOgMed && !isISODate(tilOgMed)))
    ) {
        return undefined;
    }

    return {
        arbeidsgivere,
        frilans,
        selvstendigNæringsdrivende,
        harVærtEllerErVernepliktig: arbeidData.harVærtEllerErVernepliktig,
        opptjeningIUtlandet,
        utenlandskNæring,
    };
};

export const søknadsdataToSøknadDTO = ({
    søker,
    søknadsdata,
    språk,
}: Params): Omit<SøknadApiData, 'harBekreftetOpplysninger'> | undefined => {
    const barnData = søknadsdata[SøknadStepId.OM_BARNET];
    const kursData = søknadsdata[SøknadStepId.KURS];
    const arbeidData = søknadsdata[SøknadStepId.ARBEIDSSITUASJON];
    const medlemskapData = søknadsdata[SøknadStepId.MEDLEMSKAP];
    const dokumentasjonData = søknadsdata[SøknadStepId.LEGEERKLÆRING];

    if (
        !barnData ||
        !kursData ||
        !arbeidData ||
        !medlemskapData ||
        !dokumentasjonData ||
        (språk !== 'nb' && språk !== 'nn')
    ) {
        return undefined;
    }

    const barnetsFødselsdato =
        barnData.type === 'registrerteBarn' ? barnData.registrertBarn.fødselsdato : barnData.barnetsFødselsdato;
    if (!isISODate(barnetsFødselsdato)) {
        return undefined;
    }

    const kursDto = toKursDto(kursData);
    if (!kursDto) {
        return undefined;
    }

    const arbeidDto = toArbeidDto(arbeidData, søknadsdata[SøknadStepId.ARBEIDSTID], kursData.søknadsdatoer, språk);
    if (!arbeidDto) {
        return undefined;
    }

    return {
        søkerNorskIdent: søker.fødselsnummer,
        språk,
        harForståttRettigheterOgPlikter: søknadsdata.harForståttRettigheterOgPlikter === true,
        fraOgMed: kursDto.fraOgMed,
        tilOgMed: kursDto.tilOgMed,
        barn: toBarn(barnData),
        kurs: kursDto.kurs,
        arbeidsgivere: arbeidDto.arbeidsgivere,
        frilans: arbeidDto.frilans,
        selvstendigNæringsdrivende: arbeidDto.selvstendigNæringsdrivende,
        harVærtEllerErVernepliktig: arbeidDto.harVærtEllerErVernepliktig,
        medlemskap: medlemskapToDto(medlemskapData),
        opptjeningIUtlandet: arbeidDto.opptjeningIUtlandet,
        utenlandskNæring: arbeidDto.utenlandskNæring,
        vedlegg: dokumentasjonData.vedlegg.map(({ backendUrl }) => backendUrl),
        ettersendingAvVedlegg: {
            isValid: true,
            skalEttersendeVedlegg: dokumentasjonData.skalEttersendeVedlegg,
            // Som v1: sortert synkende, slik at ANNET kommer sist.
            vedleggSomSkalEttersendes: dokumentasjonData.skalEttersendeVedlegg
                ? [...(dokumentasjonData.vedleggSomSkalEttersendes ?? [])].sort().reverse()
                : undefined,
        },
        ferieuttakIPerioden: kursDto.ferieuttakIPerioden,
        utenlandsoppholdIPerioden: kursDto.utenlandsoppholdIPerioden,
        dataBruktTilUtledningAnnetData: '',
    };
};
