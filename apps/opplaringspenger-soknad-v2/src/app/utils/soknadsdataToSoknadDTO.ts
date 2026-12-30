import type { Søker } from '@sif/api/k9-brukerdialog-prosessering';
import type { opplaeringspenger } from '@sif/k9-brukerdialog-prosessering-api';
import type { BostedUtland } from '@sif/soknad-forms';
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
    JobberIPeriodeSvar,
    type OmBarnetSøknadsdata,
    type Periode,
    type SelvstendigVirksomhet,
    type Søknadsdata,
} from '../types/Soknadsdata';
import { SøknadStepId } from '../types/SoknadStepId';

interface Params {
    søker: Søker;
    søknadsdata: Søknadsdata;
    språk: string;
}

const harUgyldigPeriode = ({ fraOgMed, tilOgMed }: Periode): boolean => !isISODate(fraOgMed) || !isISODate(tilOgMed);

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

const toVirksomhet = (virksomhet: SelvstendigVirksomhet): opplaeringspenger.VirksomhetWritable => ({
    navnPåVirksomheten: virksomhet.navnPåVirksomheten,
    fraOgMed: virksomhet.fraOgMed,
    tilOgMed: virksomhet.tilOgMed,
    registrertINorge: virksomhet.registrertINorge,
    registrertIUtlandet: virksomhet.registrertIUtlandet,
    organisasjonsnummer: virksomhet.organisasjonsnummer,
    næringstype: virksomhet.næringstype,
    harFlereAktiveVirksomheter: virksomhet.harFlereAktiveVirksomheter,
    erNyoppstartet: virksomhet.erNyoppstartet,
    fiskerErPåBladB: virksomhet.næringstype === 'FISKE' ? virksomhet.fiskerErPåBladB === true : undefined,
    næringsinntekt: virksomhet.erNyoppstartet ? virksomhet.næringsinntekt : undefined,
    yrkesaktivSisteTreFerdigliknedeÅrene:
        virksomhet.erNyoppstartet &&
        virksomhet.harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene &&
        isISODate(virksomhet.blittYrkesaktivDato)
            ? { oppstartsdato: virksomhet.blittYrkesaktivDato }
            : undefined,
    varigEndring:
        !virksomhet.erNyoppstartet &&
        virksomhet.hattVarigEndringAvNæringsinntektSiste4Kalenderår &&
        isISODate(virksomhet.varigEndringINæringsinntekt_dato) &&
        virksomhet.varigEndringINæringsinntekt_inntektEtterEndring !== undefined &&
        virksomhet.varigEndringINæringsinntekt_forklaring
            ? {
                  dato: virksomhet.varigEndringINæringsinntekt_dato,
                  inntektEtterEndring: virksomhet.varigEndringINæringsinntekt_inntektEtterEndring,
                  forklaring: virksomhet.varigEndringINæringsinntekt_forklaring,
              }
            : undefined,
    regnskapsfører:
        virksomhet.harRegnskapsfører && virksomhet.regnskapsfører_navn && virksomhet.regnskapsfører_telefon
            ? {
                  navn: virksomhet.regnskapsfører_navn,
                  telefon: virksomhet.regnskapsfører_telefon,
              }
            : undefined,
});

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

const toBosted = ({ periode, landkode, landnavn }: BostedUtland): opplaeringspenger.Bosted => ({
    fraOgMed: periode.from,
    tilOgMed: periode.to,
    landkode,
    landnavn,
});

export const søknadsdataToSøknadDTO = ({
    søker,
    søknadsdata,
    språk,
}: Params): Omit<SøknadApiData, 'harBekreftetOpplysninger'> | undefined => {
    const barnData = søknadsdata[SøknadStepId.OM_BARNET];
    const kursData = søknadsdata[SøknadStepId.KURS];
    const arbeidData = søknadsdata[SøknadStepId.ARBEIDSSITUASJON];
    const arbeidstidData = søknadsdata[SøknadStepId.ARBEIDSTID];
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
    const ferie = kursData.ferieuttakIPerioden;
    const utenlandsopphold = kursData.utenlandsoppholdIPerioden;
    if (
        !isISODate(barnetsFødselsdato) ||
        harUgyldigPeriode(kursData.søknadsperiode) ||
        kursData.søknadsdatoer.some((dato) => !isISODate(dato)) ||
        kursData.kursperioder.some(harUgyldigPeriode) ||
        kursData.kursdager.some(({ dato }) => !isISODate(dato)) ||
        (kursData.reisedager.reiserUtenforKursdager &&
            kursData.reisedager.reisedager.some(({ dato }) => !isISODate(dato))) ||
        (ferie?.skalTaUtFerieIPerioden && ferie.ferieuttak.some(harUgyldigPeriode)) ||
        (utenlandsopphold?.skalOppholdeSegIUtlandetIPerioden &&
            utenlandsopphold.utenlandsopphold.some(harUgyldigPeriode))
    ) {
        return undefined;
    }

    const arbeidstidsdatoer = getArbeidstidsdatoer(kursData.søknadsdatoer);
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
    const frilans: opplaeringspenger.FrilansOlp | undefined =
        frilansData.type === 'pågående' ||
        (frilansData.type === 'sluttetISøknadsperiode' && arbeidstidData?.frilans !== undefined)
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
    if (
        (frilans && (!isISODate(frilans.startdato) || (frilans.sluttdato && !isISODate(frilans.sluttdato)))) ||
        (selvstendig.type === 'erSN' &&
            (!isISODate(selvstendig.virksomhet.fraOgMed) ||
                (selvstendig.virksomhet.tilOgMed && !isISODate(selvstendig.virksomhet.tilOgMed))))
    ) {
        return undefined;
    }

    const selvstendigNæringsdrivende: opplaeringspenger.SelvstendigNæringsdrivendeOlpWritable | undefined =
        selvstendig.type === 'erSN'
            ? {
                  virksomhet: toVirksomhet(selvstendig.virksomhet),
                  arbeidsforhold: toArbeidsforhold(
                      arbeidstidData?.selvstendig,
                      selvstendig.jobberNormaltTimer,
                      arbeidstidsdatoer,
                  ),
              }
            : undefined;

    const opptjeningIUtlandet: opplaeringspenger.OpptjeningIUtlandet[] =
        arbeidData.opptjeningUtland.type === 'harOpptjeningUtland'
            ? arbeidData.opptjeningUtland.opptjeningUtland.map(
                  ({ navn, opptjeningType, fraOgMed, tilOgMed, land }) => ({
                      navn,
                      opptjeningType,
                      fraOgMed,
                      tilOgMed,
                      land,
                  }),
              )
            : [];

    const utenlandskNæring: opplaeringspenger.UtenlandskNæring[] =
        arbeidData.utenlandskNæring.type === 'harUtenlandskNæring'
            ? arbeidData.utenlandskNæring.utenlandskNæring.map(
                  ({ navnPåVirksomheten, næringstype, land, organisasjonsnummer, fraOgMed, tilOgMed }) => ({
                      navnPåVirksomheten,
                      næringstype,
                      land,
                      organisasjonsnummer,
                      fraOgMed,
                      tilOgMed,
                  }),
              )
            : [];

    if (
        opptjeningIUtlandet.some(harUgyldigPeriode) ||
        utenlandskNæring.some(({ fraOgMed, tilOgMed }) => !isISODate(fraOgMed) || (tilOgMed && !isISODate(tilOgMed)))
    ) {
        return undefined;
    }

    return {
        søkerNorskIdent: søker.fødselsnummer,
        språk,
        harForståttRettigheterOgPlikter: søknadsdata.harForståttRettigheterOgPlikter === true,
        fraOgMed: kursData.søknadsperiode.fraOgMed,
        tilOgMed: kursData.søknadsperiode.tilOgMed,
        barn: toBarn(barnData),
        kurs: {
            enkeltdagEllerPeriode: kursData.enkeltdagEllerPeriode,
            kursholder: {
                navn: kursData.kursholder,
                uuid: kursData.institusjonUuid,
            },
            kursperioder:
                kursData.enkeltdagEllerPeriode === 'PERIODE'
                    ? kursData.kursperioder.map(({ fraOgMed, tilOgMed }) => `${fraOgMed}/${tilOgMed}`)
                    : [],
            kursdager:
                kursData.enkeltdagEllerPeriode === 'ENKELTDAG' ? kursData.kursdager.map(({ dato }) => ({ dato })) : [],
            reise:
                kursData.enkeltdagEllerPeriode === 'PERIODE'
                    ? kursData.reisedager.reiserUtenforKursdager
                        ? {
                              reiserUtenforKursdager: true,
                              reisedager: kursData.reisedager.reisedager.map(({ dato }) => dato),
                              reisedagerBeskrivelse: kursData.reisedager.reisedagerBeskrivelse,
                          }
                        : { reiserUtenforKursdager: false }
                    : undefined,
        },
        arbeidsgivere,
        frilans,
        selvstendigNæringsdrivende,
        harVærtEllerErVernepliktig: arbeidData.harVærtEllerErVernepliktig,
        medlemskap: {
            harBoddIUtlandetSiste12Mnd: medlemskapData.harBoddIUtlandetSiste12Mnd,
            skalBoIUtlandetNeste12Mnd: medlemskapData.skalBoIUtlandetNeste12Mnd,
            utenlandsoppholdSiste12Mnd: medlemskapData.utenlandsoppholdSiste12Mnd.map(toBosted),
            utenlandsoppholdNeste12Mnd: medlemskapData.utenlandsoppholdNeste12Mnd.map(toBosted),
        },
        opptjeningIUtlandet,
        utenlandskNæring,
        vedlegg: dokumentasjonData.vedlegg.map(({ backendUrl }) => backendUrl),
        ettersendingAvVedlegg: {
            isValid: true,
            skalEttersendeVedlegg: dokumentasjonData.skalEttersendeVedlegg,
            // Som v1: sortert synkende, slik at ANNET kommer sist.
            vedleggSomSkalEttersendes: dokumentasjonData.skalEttersendeVedlegg
                ? [...(dokumentasjonData.vedleggSomSkalEttersendes ?? [])].sort().reverse()
                : undefined,
        },
        ferieuttakIPerioden: ferie && {
            skalTaUtFerieIPerioden: ferie.skalTaUtFerieIPerioden,
            ferieuttak: ferie.skalTaUtFerieIPerioden
                ? ferie.ferieuttak.map(({ fraOgMed, tilOgMed }) => ({ fraOgMed, tilOgMed }))
                : [],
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
        dataBruktTilUtledningAnnetData: '',
    };
};
