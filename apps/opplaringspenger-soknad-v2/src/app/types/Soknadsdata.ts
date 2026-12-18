import type { RegistrertBarn } from '@sif/api/k9-brukerdialog-prosessering';
import type { PersistedVedlegg } from '@sif/soknad-forms';

import { SøknadStepId } from './SoknadStepId';

export interface Periode {
    fraOgMed: string;
    tilOgMed: string;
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
    dato: string;
}

export interface Enkeltdato {
    id: string;
    dato: string;
}

export interface Ferieuttak extends Periode {
    id: string;
}

export type OmBarnetSøknadsdata =
    | { type: 'registrerteBarn'; registrertBarn: RegistrertBarn }
    | {
          type: 'annetBarn';
          barnetsNavn: string;
          barnetsFødselsdato: string;
          barnetsFødselsnummer: string;
          relasjonTilBarnet: RelasjonTilBarnet;
          relasjonTilBarnetBeskrivelse?: string;
      }
    | {
          type: 'annetBarnUtenFnr';
          barnetsNavn: string;
          barnetsFødselsdato: string;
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
    | { type: 'skalTaUtFerie'; skalTaUtFerieIPerioden: true; ferieuttak: Ferieuttak[] }
    | { type: 'skalIkkeTaUtFerie'; skalTaUtFerieIPerioden: false };

export type UtenlandsoppholdIPeriodenSøknadsdata =
    | {
          type: 'harUtenlandsopphold';
          skalOppholdeSegIUtlandetIPerioden: true;
          utenlandsopphold: Utenlandsopphold[];
      }
    | { type: 'harIkkeUtenlandsopphold'; skalOppholdeSegIUtlandetIPerioden: false };

export interface KursSøknadsdata {
    søknadsperiode: Periode;
    søknadsdatoer: string[];
    kursholder: string;
    enkeltdagEllerPeriode: Kursmodus;
    kursperioder: Kursperiode[];
    kursdager: Kursdag[];
    reisedager: ReisedagerSøknadsdata;
    ferieuttakIPerioden?: FerieuttakIPeriodenSøknadsdata;
    utenlandsoppholdIPerioden?: UtenlandsoppholdIPeriodenSøknadsdata;
}

export enum ArbeidIPeriodeType {
    ARBEIDER_IKKE = 'arbeiderIkke',
    ARBEIDER_VANLIG = 'arbeiderVanlig',
    ARBEIDER_ULIKE_UKER_TIMER = 'arbeiderUlikeUkerTimer',
}

export type ArbeidIPeriodeSøknadsdata =
    | { type: ArbeidIPeriodeType.ARBEIDER_IKKE; arbeiderIPerioden: false }
    | {
          type: ArbeidIPeriodeType.ARBEIDER_VANLIG;
          arbeiderIPerioden: true;
          arbeiderRedusert: false;
      }
    | {
          type: ArbeidIPeriodeType.ARBEIDER_ULIKE_UKER_TIMER;
          arbeiderIPerioden: true;
          arbeiderRedusert: true;
          enkeltdager: Record<string, string>;
      };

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
    type: 'pågående' | 'avsluttet';
    erAnsattISøknadsperiode: boolean;
    jobberNormaltTimer: number;
    arbeidsgiver: Arbeidsgiver;
}

export type FrilansSøknadsdata =
    | { type: 'erIkkeFrilanser'; erFrilanser: false }
    | {
          type: 'pågående';
          erFrilanser: true;
          startdato: string;
          jobberFortsattSomFrilans: true;
          jobberNormaltTimer: number;
      }
    | {
          type: 'sluttetISøknadsperiode';
          erFrilanser: true;
          startdato: string;
          jobberFortsattSomFrilans: false;
          sluttdato: string;
          jobberNormaltTimer: number;
      }
    | {
          type: 'sluttetFørSøknadsperiode';
          erFrilanser: true;
          startdato: string;
          jobberFortsattSomFrilans: false;
          sluttdato: string;
      };

export interface SelvstendigVirksomhet {
    navnPåVirksomheten: string;
    fraOgMed: string;
    tilOgMed?: string;
    registrertINorge: boolean;
    registrertIUtlandet?: Land;
    organisasjonsnummer?: string;
    næringstype: 'FISKE' | 'JORDBRUK_SKOGBRUK' | 'DAGMAMMA' | 'ANNEN';
    harFlereAktiveVirksomheter: boolean;
    erNyoppstartet: boolean;
    fiskerErPåBladB?: boolean;
    næringsinntekt?: number;
    harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene?: boolean;
    blittYrkesaktivDato?: string;
    hattVarigEndringAvNæringsinntektSiste4Kalenderår?: boolean;
    varigEndringINæringsinntekt_dato?: string;
    varigEndringINæringsinntekt_inntektEtterEndring?: number;
    varigEndringINæringsinntekt_forklaring?: string;
    harRegnskapsfører?: boolean;
    regnskapsfører_navn?: string;
    regnskapsfører_telefon?: string;
}

export type SelvstendigSøknadsdata =
    | { type: 'erIkkeSN'; erSelvstendigNæringsdrivende: false }
    | {
          type: 'erSN';
          erSelvstendigNæringsdrivende: true;
          harFlereVirksomheter: boolean;
          virksomhet: SelvstendigVirksomhet;
          jobberNormaltTimer: number;
      };

export interface OpptjeningUtland {
    id: string;
    navn: string;
    opptjeningType: 'ARBEIDSTAKER' | 'FRILANSER';
    land: Land;
    fraOgMed: string;
    tilOgMed: string;
}

export interface UtenlandskNæring {
    id: string;
    fraOgMed: string;
    tilOgMed?: string;
    navnPåVirksomheten: string;
    næringstype: 'JORDBRUK_SKOGBRUK' | 'DAGMAMMA' | 'FISKE' | 'ANNEN';
    land: Land;
    organisasjonsnummer?: string;
}

export interface ArbeidssituasjonSøknadsdata {
    arbeidsgivere?: Record<string, ArbeidAnsattSøknadsdata>;
    frilans: FrilansSøknadsdata;
    selvstendig: SelvstendigSøknadsdata;
    opptjeningUtland:
        { type: 'harOpptjeningUtland'; opptjeningUtland: OpptjeningUtland[] } | { type: 'harIkkeOpptjeningUtland' };
    utenlandskNæring:
        { type: 'harUtenlandskNæring'; utenlandskNæring: UtenlandskNæring[] } | { type: 'harIkkeUtenlandskNæring' };
    vernepliktig?: { type: 'harVærtEllerErVernepliktigYes' } | { type: 'harVærtEllerErVernepliktigNo' };
}

export interface ArbeidstidSøknadsdata {
    arbeidsgivere?: Record<string, { navn: string; arbeidIPeriode: ArbeidIPeriodeSøknadsdata }>;
    frilans?: ArbeidIPeriodeSøknadsdata;
    selvstendig?: ArbeidIPeriodeSøknadsdata;
}

export type MedlemskapSøknadsdata =
    | {
          type: 'harIkkeBoddSkalIkkeBo';
          harBoddUtenforNorgeSiste12Mnd: false;
          skalBoUtenforNorgeNeste12Mnd: false;
      }
    | {
          type: 'harBodd';
          harBoddUtenforNorgeSiste12Mnd: true;
          utenlandsoppholdSiste12Mnd: Utenlandsopphold[];
          skalBoUtenforNorgeNeste12Mnd: false;
      }
    | {
          type: 'skalBo';
          harBoddUtenforNorgeSiste12Mnd: false;
          skalBoUtenforNorgeNeste12Mnd: true;
          utenlandsoppholdNeste12Mnd: Utenlandsopphold[];
      }
    | {
          type: 'harBoddSkalBo';
          harBoddUtenforNorgeSiste12Mnd: true;
          utenlandsoppholdSiste12Mnd: Utenlandsopphold[];
          skalBoUtenforNorgeNeste12Mnd: true;
          utenlandsoppholdNeste12Mnd: Utenlandsopphold[];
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
