import { YesOrNo } from '@sif/rhf';
import { ISODate } from '@sif/utils';

export enum Næringstype {
    'FISKE' = 'FISKE',
    'JORDBRUK_SKOGBRUK' = 'JORDBRUK_SKOGBRUK',
    'DAGMAMMA' = 'DAGMAMMA',
    'ANNEN' = 'ANNEN',
}

export interface Virksomhet {
    id: string;
    næringstype: Næringstype;
    fiskerErPåBladB?: YesOrNo;
    fom: ISODate;
    tom?: ISODate;
    erPågående?: boolean;
    næringsinntekt?: number;
    navnPåVirksomheten: string;
    organisasjonsnummer?: string;
    registrertINorge: YesOrNo;
    registrertILand?: string;
    harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene?: YesOrNo;
    blittYrkesaktivDato?: ISODate;
    hattVarigEndringAvNæringsinntektSiste4Kalenderår?: YesOrNo;
    varigEndringINæringsinntekt_dato?: ISODate;
    varigEndringINæringsinntekt_inntektEtterEndring?: number;
    varigEndringINæringsinntekt_forklaring?: string;
    harRegnskapsfører: YesOrNo;
    regnskapsfører_navn?: string;
    regnskapsfører_telefon?: string;
}
