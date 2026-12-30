import type { RegistrertBarn } from '@sif/api/k9-brukerdialog-prosessering';
import type { BostedUtland, Næringstype, PersistedVedlegg, UtenlandskNæringstype } from '@sif/soknad-forms';
import type { ISODate, ISODuration } from '@sif/utils';

import { SøknadStepId } from './SoknadStepId';

export interface Periode {
    fraOgMed: ISODate;
    tilOgMed: ISODate;
}

export interface Land {
    landkode: string;
    landnavn: string;
}

export interface Utenlandsopphold extends Periode, Land {}

export type Kursmodus = 'PERIODE' | 'ENKELTDAG';

export interface Kursperiode extends Periode {
    id: string;
}

export interface Kursdag {
    id: string;
    dato: ISODate;
}

export interface Enkeltdato {
    id: string;
    dato: ISODate;
}

export interface Ferieuttak extends Periode {
    id: string;
}

export type OmBarnetSøknadsdata =
    | { type: 'registrerteBarn'; registrertBarn: RegistrertBarn }
    | {
          type: 'annetBarn';
          barnetsNavn: string;
          barnetsFødselsdato: ISODate;
          barnetsFødselsnummer: string;
          relasjonTilBarnet: RelasjonTilBarnet;
          relasjonTilBarnetBeskrivelse?: string;
      }
    | {
          type: 'annetBarnUtenFnr';
          barnetsNavn: string;
          barnetsFødselsdato: ISODate;
          årsakManglerIdentitetsnummer: ÅrsakBarnetManglerIdentitet;
          relasjonTilBarnet: RelasjonTilBarnet;
          relasjonTilBarnetBeskrivelse?: string;
          fødselsattest: PersistedVedlegg[];
      };

export type RelasjonTilBarnet = 'MOR' | 'MEDMOR' | 'FAR' | 'FOSTERFORELDER' | 'ANNET';
export type ÅrsakBarnetManglerIdentitet = 'NYFØDT' | 'BARNET_BOR_I_UTLANDET' | 'ANNET';

export type ReisedagerSøknadsdata =
    | { reiserUtenforKursdager: false }
    | {
          reiserUtenforKursdager: true;
          reisedager: Enkeltdato[];
          reisedagerBeskrivelse: string;
      };

export type FerieuttakIPeriodenSøknadsdata =
    { skalTaUtFerieIPerioden: true; ferieuttak: Ferieuttak[] } | { skalTaUtFerieIPerioden: false };

export type UtenlandsoppholdIPeriodenSøknadsdata =
    | { skalOppholdeSegIUtlandetIPerioden: true; utenlandsopphold: Utenlandsopphold[] }
    | { skalOppholdeSegIUtlandetIPerioden: false };

export interface KursSøknadsdata {
    søknadsperiode: Periode;
    søknadsdatoer: ISODate[];
    kursholder: string;
    /** Satt når kursholder er valgt fra listen over institusjoner. Mangler ved fritekst. */
    institusjonUuid?: string;
    enkeltdagEllerPeriode: Kursmodus;
    kursperioder: Kursperiode[];
    kursdager: Kursdag[];
    reisedager: ReisedagerSøknadsdata;
    ferieuttakIPerioden?: FerieuttakIPeriodenSøknadsdata;
    utenlandsoppholdIPerioden?: UtenlandsoppholdIPeriodenSøknadsdata;
}

/** Verdiene er de samme som jobberIPerioden i API-et. */
export enum JobberIPeriodeSvar {
    somVanlig = 'SOM_VANLIG',
    redusert = 'REDUSERT',
    heltFravær = 'HELT_FRAVÆR',
}

export type ArbeidIPeriodeSøknadsdata =
    | { jobberIPerioden: JobberIPeriodeSvar.heltFravær | JobberIPeriodeSvar.somVanlig }
    | { jobberIPerioden: JobberIPeriodeSvar.redusert; enkeltdager: Record<string, string> };

export enum ArbeidsgiverType {
    PRIVAT = 'PRIVAT',
    ORGANISASJON = 'ORGANISASJON',
    FRILANSOPPDRAG = 'FRILANSOPPDRAG',
}

export interface Arbeidsgiver {
    id: string;
    type: ArbeidsgiverType;
    navn: string;
    organisasjonsnummer?: string;
    offentligIdent?: string;
    ansattFom?: string;
    ansattTom?: string;
}

export interface ArbeidAnsattSøknadsdata {
    erAnsattISøknadsperiode: boolean;
    jobberNormaltTimer: ISODuration;
    arbeidsgiver: Arbeidsgiver;
}

export type FrilansSøknadsdata =
    | { type: 'erIkkeFrilanser' }
    | { type: 'pågående'; startdato: ISODate; jobberNormaltTimer: ISODuration }
    | { type: 'sluttetISøknadsperiode'; startdato: ISODate; sluttdato: ISODate; jobberNormaltTimer: ISODuration }
    | { type: 'sluttetFørSøknadsperiode'; startdato: ISODate; sluttdato: ISODate };

export interface SelvstendigVirksomhet {
    navnPåVirksomheten: string;
    fraOgMed: ISODate;
    tilOgMed?: ISODate;
    registrertINorge: boolean;
    registrertIUtlandet?: Land;
    organisasjonsnummer?: string;
    næringstype: Næringstype;
    harFlereAktiveVirksomheter: boolean;
    erNyoppstartet: boolean;
    fiskerErPåBladB?: boolean;
    næringsinntekt?: number;
    harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene?: boolean;
    blittYrkesaktivDato?: ISODate;
    hattVarigEndringAvNæringsinntektSiste4Kalenderår?: boolean;
    varigEndringINæringsinntekt_dato?: ISODate;
    varigEndringINæringsinntekt_inntektEtterEndring?: number;
    varigEndringINæringsinntekt_forklaring?: string;
    harRegnskapsfører?: boolean;
    regnskapsfører_navn?: string;
    regnskapsfører_telefon?: string;
}

export type SelvstendigSøknadsdata =
    | { type: 'erIkkeSN' }
    | {
          type: 'erSN';
          harFlereVirksomheter: boolean;
          virksomhet: SelvstendigVirksomhet;
          jobberNormaltTimer: ISODuration;
      };

export interface OpptjeningUtland {
    id: string;
    navn: string;
    opptjeningType: 'ARBEIDSTAKER' | 'FRILANSER';
    land: Land;
    fraOgMed: ISODate;
    tilOgMed: ISODate;
}

export interface UtenlandskNæring {
    id: string;
    fraOgMed: ISODate;
    tilOgMed?: ISODate;
    navnPåVirksomheten: string;
    næringstype: UtenlandskNæringstype;
    land: Land;
    organisasjonsnummer?: string;
}

export interface ArbeidssituasjonSøknadsdata {
    arbeidsgivere?: Record<string, ArbeidAnsattSøknadsdata>;
    /** Lagres slik at oppsummeringen viser de samme oppdragene som steget. */
    frilansoppdrag?: Arbeidsgiver[];
    frilans: FrilansSøknadsdata;
    selvstendig: SelvstendigSøknadsdata;
    opptjeningUtland:
        { type: 'harOpptjeningUtland'; opptjeningUtland: OpptjeningUtland[] } | { type: 'harIkkeOpptjeningUtland' };
    utenlandskNæring:
        { type: 'harUtenlandskNæring'; utenlandskNæring: UtenlandskNæring[] } | { type: 'harIkkeUtenlandskNæring' };
    harVærtEllerErVernepliktig?: boolean;
}

export interface ArbeidstidSøknadsdata {
    arbeidsgivere?: Record<string, { navn: string; arbeidIPeriode: ArbeidIPeriodeSøknadsdata }>;
    frilans?: ArbeidIPeriodeSøknadsdata;
    selvstendig?: ArbeidIPeriodeSøknadsdata;
}

export type MedlemskapSøknadsdata = {
    harBoddIUtlandetSiste12Mnd: boolean;
    utenlandsoppholdSiste12Mnd: BostedUtland[];
    skalBoIUtlandetNeste12Mnd: boolean;
    utenlandsoppholdNeste12Mnd: BostedUtland[];
};

export enum VedleggType {
    LEGEERKLÆRING = 'LEGEERKLÆRING',
    KURSINFORMASJON = 'KURSINFORMASJON',
    ANNET = 'ANNET',
}

export interface LegeerklæringSøknadsdata {
    vedlegg: PersistedVedlegg[];
    skalEttersendeVedlegg: boolean;
    vedleggSomSkalEttersendes?: VedleggType[];
}

export interface Søknadsdata {
    harForståttRettigheterOgPlikter?: boolean;
    [SøknadStepId.OM_BARNET]?: OmBarnetSøknadsdata;
    [SøknadStepId.KURS]?: KursSøknadsdata;
    [SøknadStepId.ARBEIDSSITUASJON]?: ArbeidssituasjonSøknadsdata;
    [SøknadStepId.ARBEIDSTID]?: ArbeidstidSøknadsdata;
    [SøknadStepId.MEDLEMSKAP]?: MedlemskapSøknadsdata;
    [SøknadStepId.LEGEERKLÆRING]?: LegeerklæringSøknadsdata;
    [SøknadStepId.OPPSUMMERING]?: never;
}
