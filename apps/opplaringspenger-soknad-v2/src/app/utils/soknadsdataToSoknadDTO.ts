import type { Søker } from '@sif/api/k9-brukerdialog-prosessering';
import type { opplaeringspenger } from '@sif/k9-brukerdialog-prosessering-api';
import type { k9Sak } from '@sif/k9-sak-innsyn-api';
import { decimalDurationToISODuration, formatName, isISODate, type ISODate } from '@sif/utils';

import type { SøknadApiData } from '../types/SoknadApiData';
import {
    type ArbeidIPeriodeSøknadsdata,
    ArbeidIPeriodeType,
    type ArbeidssituasjonSøknadsdata,
    type OmBarnetSøknadsdata,
    type SelvstendigVirksomhet,
    type Søknadsdata,
    type Utenlandsopphold,
} from '../types/Soknadsdata';
import { SøknadStepId } from '../types/SoknadStepId';

interface Params {
    søker: Søker;
    institusjoner: k9Sak.Opplæringsinstitusjon[];
    søknadsdata: Søknadsdata;
    språk: string;
}

const toArbeidIPeriode = (
    data: ArbeidIPeriodeSøknadsdata,
    søknadsdatoer: ISODate[],
    jobberNormaltTimer: number,
): opplaeringspenger.ArbeidIPeriode | undefined => {
    const enkeltdagerFravær = søknadsdatoer.map((dato) => ({
        dato,
        tid:
            data.type === ArbeidIPeriodeType.ARBEIDER_IKKE
                ? decimalDurationToISODuration(jobberNormaltTimer / 5)
                : data.type === ArbeidIPeriodeType.ARBEIDER_VANLIG
                  ? 'PT0H0M'
                  : (data.enkeltdager[dato] ?? 'PT0H0M'),
    }));
    if (enkeltdagerFravær.some(({ dato }) => !isISODate(dato))) {
        return undefined;
    }

    return {
        jobberIPerioden:
            data.type === ArbeidIPeriodeType.ARBEIDER_IKKE
                ? 'HELT_FRAVÆR'
                : data.type === ArbeidIPeriodeType.ARBEIDER_VANLIG
                  ? 'SOM_VANLIG'
                  : 'REDUSERT',
        enkeltdager: [],
        enkeltdagerFravær,
    };
};

const toVirksomhet = (virksomhet: SelvstendigVirksomhet): opplaeringspenger.VirksomhetWritable | undefined => {
    if (!isISODate(virksomhet.fraOgMed) || (virksomhet.tilOgMed && !isISODate(virksomhet.tilOgMed))) {
        return undefined;
    }

    return {
        navnPåVirksomheten: virksomhet.navnPåVirksomheten,
        fraOgMed: virksomhet.fraOgMed,
        tilOgMed: virksomhet.tilOgMed as ISODate | undefined,
        registrertINorge: virksomhet.registrertINorge,
        registrertIUtlandet: virksomhet.registrertIUtlandet,
        organisasjonsnummer: virksomhet.organisasjonsnummer,
        næringstype: virksomhet.næringstype,
        harFlereAktiveVirksomheter: virksomhet.harFlereAktiveVirksomheter,
        erNyoppstartet: virksomhet.erNyoppstartet,
        fiskerErPåBladB: virksomhet.næringstype === 'FISKE' ? virksomhet.fiskerErPåBladB : undefined,
        næringsinntekt: virksomhet.erNyoppstartet ? virksomhet.næringsinntekt : undefined,
        yrkesaktivSisteTreFerdigliknedeÅrene:
            virksomhet.erNyoppstartet &&
            virksomhet.harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene &&
            virksomhet.blittYrkesaktivDato &&
            isISODate(virksomhet.blittYrkesaktivDato)
                ? { oppstartsdato: virksomhet.blittYrkesaktivDato }
                : undefined,
        varigEndring:
            !virksomhet.erNyoppstartet &&
            virksomhet.hattVarigEndringAvNæringsinntektSiste4Kalenderår &&
            virksomhet.varigEndringINæringsinntekt_dato &&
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
    };
};

const toArbeidsforhold = (
    arbeidIPeriode: ArbeidIPeriodeSøknadsdata | undefined,
    jobberNormaltTimer: number,
    søknadsdatoer: ISODate[],
    defaultHeltFravær = false,
): opplaeringspenger.ArbeidsforholdOlp | undefined => {
    if (!arbeidIPeriode) {
        return defaultHeltFravær
            ? {
                  jobberNormaltTimer,
                  arbeidIPeriode: {
                      jobberIPerioden: 'HELT_FRAVÆR',
                      enkeltdager: [],
                      enkeltdagerFravær: søknadsdatoer.map((dato) => ({ dato, tid: 'PT0H0M' })),
                  },
              }
            : undefined;
    }
    const mapped = toArbeidIPeriode(arbeidIPeriode, søknadsdatoer, jobberNormaltTimer);
    return mapped ? { arbeidIPeriode: mapped, jobberNormaltTimer } : undefined;
};

const erFrilansAktiv = (arbeid: ArbeidssituasjonSøknadsdata) =>
    arbeid.frilans.type === 'pågående' || arbeid.frilans.type === 'sluttetISøknadsperiode';

const toBarn = (barn: OmBarnetSøknadsdata): opplaeringspenger.BarnDetaljer | undefined => {
    if (barn.type === 'registrerteBarn') {
        if (!isISODate(barn.registrertBarn.fødselsdato)) {
            return undefined;
        }
        return {
            aktørId: barn.registrertBarn.aktørId,
            navn: formatName(barn.registrertBarn),
            fødselsdato: barn.registrertBarn.fødselsdato,
        };
    }

    if (!isISODate(barn.barnetsFødselsdato)) {
        return undefined;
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

const toBosted = (opphold: Utenlandsopphold): opplaeringspenger.Bosted | undefined => {
    if (!isISODate(opphold.fraOgMed) || !isISODate(opphold.tilOgMed)) {
        return undefined;
    }
    return {
        fraOgMed: opphold.fraOgMed as ISODate,
        tilOgMed: opphold.tilOgMed as ISODate,
        landkode: opphold.landkode,
        landnavn: opphold.landnavn,
    };
};

export const søknadsdataToSøknadDTO = ({
    søker,
    institusjoner,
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
    const søknadsdatoer = kursData.søknadsdatoer.filter(isISODate);
    if (!isISODate(kursData.søknadsperiode.fraOgMed) || !isISODate(kursData.søknadsperiode.tilOgMed)) {
        return undefined;
    }
    if (
        kursData.søknadsdatoer.some((dato) => !isISODate(dato)) ||
        kursData.kursperioder.some(({ fraOgMed, tilOgMed }) => !isISODate(fraOgMed) || !isISODate(tilOgMed)) ||
        kursData.kursdager.some(({ dato }) => !isISODate(dato)) ||
        (kursData.reisedager.reiserUtenforKursdager &&
            kursData.reisedager.reisedager.some(({ dato }) => !isISODate(dato)))
    ) {
        return undefined;
    }

    const barn = toBarn(barnData);
    if (!barn) {
        return undefined;
    }

    const arbeidsgivere: opplaeringspenger.ArbeidsgiverOlpWritable[] = [];
    for (const [id, forhold] of Object.entries(arbeidData.arbeidsgivere ?? {})) {
        let arbeidsforhold: opplaeringspenger.ArbeidsforholdOlp | undefined;
        if (forhold.erAnsattISøknadsperiode) {
            arbeidsforhold = toArbeidsforhold(
                arbeidstidData?.arbeidsgivere?.[id]?.arbeidIPeriode,
                forhold.jobberNormaltTimer,
                søknadsdatoer,
            );
            if (!arbeidsforhold) {
                return undefined;
            }
        } else {
            arbeidsforhold = toArbeidsforhold(undefined, forhold.jobberNormaltTimer, søknadsdatoer, true);
        }
        arbeidsgivere.push({
            navn: forhold.arbeidsgiver.navn,
            organisasjonsnummer: forhold.arbeidsgiver.organisasjonsnummer,
            erAnsatt: forhold.erAnsattISøknadsperiode,
            arbeidsforhold,
        });
    }

    let frilans: opplaeringspenger.FrilansOlp | undefined;
    if (arbeidData.frilans.type === 'pågående' || arbeidData.frilans.type === 'sluttetISøknadsperiode') {
        const frilansData = arbeidData.frilans;
        if (!isISODate(frilansData.startdato)) {
            return undefined;
        }
        if ('sluttdato' in frilansData && frilansData.sluttdato && !isISODate(frilansData.sluttdato)) {
            return undefined;
        }
        const arbeidsforhold = erFrilansAktiv(arbeidData)
            ? toArbeidsforhold(arbeidstidData?.frilans, frilansData.jobberNormaltTimer, søknadsdatoer)
            : undefined;
        if (erFrilansAktiv(arbeidData) && !arbeidsforhold) {
            return undefined;
        }
        frilans = {
            harHattInntektSomFrilanser: true,
            jobberFortsattSomFrilans: frilansData.jobberFortsattSomFrilans,
            startdato: frilansData.startdato,
            sluttdato: 'sluttdato' in frilansData ? (frilansData.sluttdato as ISODate) : undefined,
            arbeidsforhold,
        };
    }

    let selvstendigNæringsdrivende: opplaeringspenger.SelvstendigNæringsdrivendeOlpWritable | undefined;
    if (arbeidData.selvstendig.type === 'erSN') {
        const virksomhet = toVirksomhet(arbeidData.selvstendig.virksomhet);
        const arbeidsforhold = toArbeidsforhold(
            arbeidstidData?.selvstendig,
            arbeidData.selvstendig.jobberNormaltTimer,
            søknadsdatoer,
        );
        if (!virksomhet || !arbeidsforhold) {
            return undefined;
        }
        selvstendigNæringsdrivende = { virksomhet, arbeidsforhold };
    }

    const courseInstitution = institusjoner.find(({ navn }) => navn === kursData.kursholder);
    const kursperioder = kursData.kursperioder.map(({ fraOgMed, tilOgMed }) => `${fraOgMed}/${tilOgMed}`);
    const utenlandsoppholdSiste12Mnd =
        'utenlandsoppholdSiste12Mnd' in medlemskapData ? medlemskapData.utenlandsoppholdSiste12Mnd.map(toBosted) : [];
    const utenlandsoppholdNeste12Mnd =
        'utenlandsoppholdNeste12Mnd' in medlemskapData ? medlemskapData.utenlandsoppholdNeste12Mnd.map(toBosted) : [];
    if (utenlandsoppholdSiste12Mnd.some((item) => !item) || utenlandsoppholdNeste12Mnd.some((item) => !item)) {
        return undefined;
    }

    const opptjeningIUtlandet: opplaeringspenger.OpptjeningIUtlandet[] =
        arbeidData.opptjeningUtland.type === 'harOpptjeningUtland'
            ? arbeidData.opptjeningUtland.opptjeningUtland.map((item) => ({
                  navn: item.navn,
                  opptjeningType: item.opptjeningType,
                  fraOgMed: item.fraOgMed as ISODate,
                  tilOgMed: item.tilOgMed as ISODate,
                  land: {
                      landkode: item.land.landkode,
                      landnavn: item.land.landnavn,
                  },
              }))
            : [];
    if (opptjeningIUtlandet.some(({ fraOgMed, tilOgMed }) => !isISODate(fraOgMed) || !isISODate(tilOgMed))) {
        return undefined;
    }

    const utenlandskNæring: opplaeringspenger.UtenlandskNæring[] =
        arbeidData.utenlandskNæring.type === 'harUtenlandskNæring'
            ? arbeidData.utenlandskNæring.utenlandskNæring.map((item) => ({
                  navnPåVirksomheten: item.navnPåVirksomheten,
                  næringstype: item.næringstype,
                  land: item.land,
                  organisasjonsnummer: item.organisasjonsnummer,
                  fraOgMed: item.fraOgMed as ISODate,
                  tilOgMed: item.tilOgMed as ISODate | undefined,
              }))
            : [];
    if (utenlandskNæring.some(({ fraOgMed, tilOgMed }) => !isISODate(fraOgMed) || (tilOgMed && !isISODate(tilOgMed)))) {
        return undefined;
    }

    const ferieuttakIPerioden =
        kursData.ferieuttakIPerioden === undefined
            ? undefined
            : kursData.ferieuttakIPerioden.skalTaUtFerieIPerioden
              ? {
                    skalTaUtFerieIPerioden: true as const,
                    ferieuttak: kursData.ferieuttakIPerioden.ferieuttak.map(({ fraOgMed, tilOgMed }) => ({
                        fraOgMed: fraOgMed as ISODate,
                        tilOgMed: tilOgMed as ISODate,
                    })),
                }
              : { skalTaUtFerieIPerioden: false, ferieuttak: [] };
    if (
        ferieuttakIPerioden?.ferieuttak.some(({ fraOgMed, tilOgMed }) => !isISODate(fraOgMed) || !isISODate(tilOgMed))
    ) {
        return undefined;
    }

    const utenlandsoppholdIPerioden =
        kursData.utenlandsoppholdIPerioden === undefined
            ? undefined
            : kursData.utenlandsoppholdIPerioden.skalOppholdeSegIUtlandetIPerioden
              ? {
                    skalOppholdeSegIUtlandetIPerioden: true as const,
                    opphold: kursData.utenlandsoppholdIPerioden.utenlandsopphold.map(
                        ({ fraOgMed, tilOgMed, landkode, landnavn }) => ({
                            fraOgMed: fraOgMed as ISODate,
                            tilOgMed: tilOgMed as ISODate,
                            landkode,
                            landnavn,
                            isValid: true,
                        }),
                    ),
                }
              : { skalOppholdeSegIUtlandetIPerioden: false, opphold: [] };
    if (
        utenlandsoppholdIPerioden?.opphold.some(
            ({ fraOgMed, tilOgMed }) => !isISODate(fraOgMed) || !isISODate(tilOgMed),
        )
    ) {
        return undefined;
    }

    const harAktivtArbeidsforhold =
        Object.values(arbeidData.arbeidsgivere ?? {}).some(({ erAnsattISøknadsperiode }) => erAnsattISøknadsperiode) ||
        erFrilansAktiv(arbeidData) ||
        arbeidData.selvstendig.type === 'erSN';

    return {
        søkerNorskIdent: søker.fødselsnummer,
        språk,
        harForståttRettigheterOgPlikter: søknadsdata.harForståttRettigheterOgPlikter === true,
        fraOgMed: kursData.søknadsperiode.fraOgMed,
        tilOgMed: kursData.søknadsperiode.tilOgMed,
        barn,
        kurs: {
            enkeltdagEllerPeriode: kursData.enkeltdagEllerPeriode,
            kursholder: {
                navn: kursData.kursholder,
                uuid: courseInstitution?.uuid,
            },
            kursperioder: kursData.enkeltdagEllerPeriode === 'PERIODE' ? kursperioder : [],
            kursdager:
                kursData.enkeltdagEllerPeriode === 'ENKELTDAG'
                    ? kursData.kursdager.map(({ dato }) => ({ dato: dato as ISODate }))
                    : [],
            reise:
                kursData.enkeltdagEllerPeriode === 'PERIODE'
                    ? kursData.reisedager.reiserUtenforKursdager
                        ? {
                              reiserUtenforKursdager: true,
                              reisedager: kursData.reisedager.reisedager.map(({ dato }) => dato as ISODate),
                              reisedagerBeskrivelse: kursData.reisedager.reisedagerBeskrivelse,
                          }
                        : { reiserUtenforKursdager: false }
                    : undefined,
        },
        arbeidsgivere,
        frilans,
        selvstendigNæringsdrivende,
        harVærtEllerErVernepliktig: harAktivtArbeidsforhold
            ? undefined
            : arbeidData.vernepliktig?.type === 'harVærtEllerErVernepliktigYes'
              ? true
              : arbeidData.vernepliktig?.type === 'harVærtEllerErVernepliktigNo'
                ? false
                : undefined,
        medlemskap: {
            harBoddIUtlandetSiste12Mnd: medlemskapData.harBoddUtenforNorgeSiste12Mnd,
            skalBoIUtlandetNeste12Mnd: medlemskapData.skalBoUtenforNorgeNeste12Mnd,
            utenlandsoppholdSiste12Mnd: utenlandsoppholdSiste12Mnd as opplaeringspenger.Bosted[],
            utenlandsoppholdNeste12Mnd: utenlandsoppholdNeste12Mnd as opplaeringspenger.Bosted[],
        },
        opptjeningIUtlandet,
        utenlandskNæring,
        vedlegg: dokumentasjonData.vedlegg.map(({ backendUrl }) => backendUrl),
        ettersendingAvVedlegg: {
            isValid: true,
            skalEttersendeVedlegg: dokumentasjonData.skalEttersendeVedlegg,
            vedleggSomSkalEttersendes: dokumentasjonData.skalEttersendeVedlegg
                ? [...(dokumentasjonData.vedleggSomSkalEttersendes ?? [])].sort().reverse()
                : undefined,
        },
        ferieuttakIPerioden,
        utenlandsoppholdIPerioden,
        dataBruktTilUtledningAnnetData: '',
    };
};
