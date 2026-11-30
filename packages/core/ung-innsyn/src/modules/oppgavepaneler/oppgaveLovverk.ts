import { OppgaveType, OppgaveYtelsetype } from '@sif/ung-brukerdialog-api';

import type { UngInnsynMessageKeys } from '../../i18n';

export type Lovlenke = {
    url: string;
    tekstKey: UngInnsynMessageKeys;
};

const arbeidsmarkedsloven13: Lovlenke = {
    url: 'https://lovdata.no/lov/2004-12-10-76/%C2%A713',
    tekstKey: '@ungInnsyn.lovlenke.arbeidsmarkedsloven_13_fjerde_ledd',
};
const forskriftUpy11: Lovlenke = {
    url: 'https://lovdata.no/dokument/LTI/forskrift/2025-06-20-1182',
    tekstKey: '@ungInnsyn.lovlenke.forskriftUpy_11',
};
const folketrygdloven25_13: Lovlenke = {
    url: 'https://lovdata.no/dokument/NL/lov/1997-02-28-19/KAPITTEL_9-1#%C2%A725-13',
    tekstKey: '@ungInnsyn.lovlenke.folketrygdloven_25_13_tredje_ledd',
};
const forskriftAktivitetspenger2: Lovlenke = {
    url: 'https://lovdata.no/dokument/LF/forskrift/2026-09-27-1944/KAPITTEL_2#%C2%A72',
    tekstKey: '@ungInnsyn.lovlenke.forskriftAktivitetspenger_2',
};

const upy = [arbeidsmarkedsloven13, forskriftUpy11];
const aktInntekt = [arbeidsmarkedsloven13, forskriftAktivitetspenger2];
const aktOpphor = [folketrygdloven25_13, forskriftAktivitetspenger2];

/** Record-typen gir kompileringsfeil når backend får en ny OppgaveType. */
export const OPPGAVE_LOVVERK: Record<OppgaveType, Partial<Record<OppgaveYtelsetype, Lovlenke[]>>> = {
    BEKREFT_ENDRET_STARTDATO: { UNGDOMSYTELSE: upy },
    BEKREFT_ENDRET_SLUTTDATO: { UNGDOMSYTELSE: upy },
    BEKREFT_ENDRET_PERIODE: { UNGDOMSYTELSE: upy },
    BEKREFT_OPPHOR_VED_MAKSDATO: { UNGDOMSYTELSE: upy },
    BEKREFT_AVVIK_REGISTERINNTEKT: { UNGDOMSYTELSE: upy, AKTIVITETSPENGER: aktInntekt },
    RAPPORTER_INNTEKT: { UNGDOMSYTELSE: upy, AKTIVITETSPENGER: aktInntekt },
    SØK_YTELSE: { UNGDOMSYTELSE: upy },
    BEKREFT_BOSTED: { AKTIVITETSPENGER: aktOpphor },
    BEKREFT_ANDRE_LIVSOPPHOLDSYTELSER: { AKTIVITETSPENGER: aktOpphor },
    BEKREFT_AKTIVITET: { AKTIVITETSPENGER: aktOpphor },
    BEKREFT_BISTAND: { AKTIVITETSPENGER: aktOpphor },
};

export const getLovLenker = (oppgave: { oppgavetype: OppgaveType; ytelsetype: OppgaveYtelsetype }): Lovlenke[] =>
    OPPGAVE_LOVVERK[oppgave.oppgavetype][oppgave.ytelsetype] ?? [];
