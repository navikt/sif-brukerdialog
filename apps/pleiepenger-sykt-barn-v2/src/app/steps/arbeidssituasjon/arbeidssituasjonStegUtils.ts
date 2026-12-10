import type { ArbeidssituasjonSøknadsdata } from '@app/types/ArbeidssituasjonSoknadsdata';
import type { Arbeidsgivere } from '@sif/api/k9-brukerdialog-prosessering';
import { YesOrNo } from '@sif/rhf';
import {
    dateToISODate,
    durationToISODuration,
    ISODate,
    ISODateToDate,
    ISODuration,
    ISODurationToDuration,
    yesOrNoToBoolean,
} from '@sif/utils';

import {
    AnsattFormValue,
    Ansettelsesperiode,
    ArbeidssituasjonFormValues,
    Frilanstype,
    RegistrertFrilansoppdrag,
} from './types';

const yes = (value?: YesOrNo) => value === YesOrNo.YES;
// Ubesvart er undefined i v2, ikke YesOrNo.UNANSWERED som getYesOrNoFromBoolean gir
const toYesOrNo = (value?: boolean) => (value === undefined ? undefined : value ? YesOrNo.YES : YesOrNo.NO);
const toFormDuration = (duration?: ISODuration) => (duration ? ISODurationToDuration(duration) : undefined);

export const getStartdatoForNySomFrilanser = (søknadsperiodeStart: ISODate): ISODate => {
    const dato = ISODateToDate(søknadsperiodeStart);
    dato.setDate(1);
    dato.setMonth(dato.getMonth() - 3);
    return dateToISODate(dato);
};

const dagenEtter = (dato: ISODate): ISODate => {
    const nesteDag = ISODateToDate(dato);
    nesteDag.setDate(nesteDag.getDate() + 1);
    return dateToISODate(nesteDag);
};

const mergeAnsettelsesperioder = (perioder: Ansettelsesperiode[]): Ansettelsesperiode[] => {
    const resultat: Ansettelsesperiode[] = [];
    for (const periode of [...perioder].sort((a, b) => (a.ansattFom ?? '').localeCompare(b.ansattFom ?? ''))) {
        const forrige = resultat.at(-1);
        if (
            forrige &&
            (!forrige.ansattTom || !periode.ansattFom || periode.ansattFom <= dagenEtter(forrige.ansattTom))
        ) {
            forrige.ansattTom =
                !forrige.ansattTom || !periode.ansattTom
                    ? undefined
                    : forrige.ansattTom > periode.ansattTom
                      ? forrige.ansattTom
                      : periode.ansattTom;
        } else {
            resultat.push({ ...periode });
        }
    }
    return resultat;
};

export const syncArbeidsgivere = (
    arbeidsgivere: Arbeidsgivere,
    eksisterende: AnsattFormValue[] = [],
): { ansatt: AnsattFormValue[]; frilansoppdrag: RegistrertFrilansoppdrag[] } => ({
    ansatt: [...new Set(arbeidsgivere.organisasjoner.map((a) => a.organisasjonsnummer))].map((id) => {
        const perioder = arbeidsgivere.organisasjoner.filter((a) => a.organisasjonsnummer === id);
        const arbeidsgiver = perioder[0];
        return {
            ...eksisterende.find((forhold) => forhold.id === id),
            id,
            navn: arbeidsgiver.navn || id,
            organisasjonsnummer: id,
            ansettelsesperioder: mergeAnsettelsesperioder(
                perioder.map(({ ansattFom, ansattTom }) => ({ ansattFom, ansattTom })),
            ),
        };
    }),
    frilansoppdrag: (arbeidsgivere.frilansoppdrag ?? []).map((oppdrag) => ({
        id: oppdrag.organisasjonsnummer || oppdrag.offentligIdent || 'ukjent',
        navn: oppdrag.navn || 'Frilansoppdrag',
        ansattFom: oppdrag.ansattFom,
        ansattTom: oppdrag.ansattTom,
    })),
});

export const skalViseVerneplikt = (values: ArbeidssituasjonFormValues): boolean => {
    if (
        values.frilans?.harHattInntektSomFrilanser !== YesOrNo.NO ||
        values.selvstendig?.harHattInntektSomSN !== YesOrNo.NO
    ) {
        return false;
    }
    return (values.ansatt_arbeidsforhold ?? []).every(
        (forhold) => forhold.erAnsatt === YesOrNo.NO && forhold.sluttetFørSøknadsperiode === YesOrNo.YES,
    );
};

export const cleanupArbeidssituasjonFormValues = (
    values: ArbeidssituasjonFormValues,
    visNormalarbeidstidForIkkeFrilanser = false,
): ArbeidssituasjonFormValues => {
    const frilans = values.frilans ? { ...values.frilans } : undefined;
    const omsorgsstønad = values.omsorgsstønad ? { ...values.omsorgsstønad } : undefined;
    const fosterhjem = values.fosterhjemsgodtgjørelse ? { ...values.fosterhjemsgodtgjørelse } : undefined;
    const selvstendig = values.selvstendig ? { ...values.selvstendig } : undefined;

    if (frilans?.harHattInntektSomFrilanser === YesOrNo.NO) {
        delete frilans.frilanstype;
        delete frilans.misterHonorar;
        delete frilans.startetFørSisteTreHeleMåneder;
        delete frilans.startdato;
        delete frilans.erFortsattFrilanser;
        delete frilans.sluttdato;
        if (
            !visNormalarbeidstidForIkkeFrilanser ||
            (values.frilansoppdrag?.length ?? 0) === 0 ||
            values.omsorgsstønad?.mottarOmsorgsstønad !== YesOrNo.NO
        ) {
            delete frilans.timerPerUke;
        }
    }
    if (frilans && frilans.frilanstype !== Frilanstype.HONORAR) {
        delete frilans.misterHonorar;
    }
    if (frilans && frilans.frilanstype === Frilanstype.HONORAR && frilans.misterHonorar !== YesOrNo.YES) {
        delete frilans.startetFørSisteTreHeleMåneder;
        delete frilans.startdato;
        delete frilans.erFortsattFrilanser;
        delete frilans.sluttdato;
        delete frilans.timerPerUke;
    }
    if (frilans && frilans.startetFørSisteTreHeleMåneder === YesOrNo.YES) {
        delete frilans.startdato;
    }
    if (frilans && frilans.erFortsattFrilanser === YesOrNo.YES) {
        delete frilans.sluttdato;
    }

    if (selvstendig?.harHattInntektSomSN === YesOrNo.NO) {
        delete selvstendig.harFlereVirksomheter;
        delete selvstendig.virksomhet;
        delete selvstendig.timerPerUke;
    }
    if (omsorgsstønad && omsorgsstønad.mottarOmsorgsstønad !== YesOrNo.YES) {
        delete omsorgsstønad.mottarOmsorgsstønadIHelePerioden;
        delete omsorgsstønad.starterUndeveis;
        delete omsorgsstønad.startdato;
        delete omsorgsstønad.slutterUnderveis;
        delete omsorgsstønad.sluttdato;
        delete omsorgsstønad.antallTimer;
    }
    if (omsorgsstønad && omsorgsstønad.mottarOmsorgsstønadIHelePerioden === YesOrNo.YES) {
        delete omsorgsstønad.starterUndeveis;
        delete omsorgsstønad.startdato;
        delete omsorgsstønad.slutterUnderveis;
        delete omsorgsstønad.sluttdato;
    }
    if (omsorgsstønad && omsorgsstønad.starterUndeveis === YesOrNo.NO) {
        delete omsorgsstønad.startdato;
    }
    if (omsorgsstønad && omsorgsstønad.slutterUnderveis === YesOrNo.NO) {
        delete omsorgsstønad.sluttdato;
    }

    if (fosterhjem && fosterhjem.mottarFosterhjemsgodtgjørelse !== YesOrNo.YES) {
        delete fosterhjem.erFrikjøptFraJobb;
    }
    if (fosterhjem && fosterhjem.erFrikjøptFraJobb !== YesOrNo.YES) {
        delete fosterhjem.frikjøptBeskrivelse;
    }
    if (fosterhjem && fosterhjem.erFrikjøptFraJobb !== YesOrNo.NO) {
        delete fosterhjem.mottarFosterhjemsgodtgjørelseIHelePerioden;
    }
    if (fosterhjem && fosterhjem.mottarFosterhjemsgodtgjørelseIHelePerioden !== YesOrNo.NO) {
        delete fosterhjem.starterUndeveis;
        delete fosterhjem.startdato;
        delete fosterhjem.slutterUnderveis;
        delete fosterhjem.sluttdato;
    }
    if (fosterhjem && fosterhjem.starterUndeveis === YesOrNo.NO) {
        delete fosterhjem.startdato;
    }
    if (fosterhjem && fosterhjem.slutterUnderveis === YesOrNo.NO) {
        delete fosterhjem.sluttdato;
    }

    return {
        ...values,
        ansatt_arbeidsforhold: (values.ansatt_arbeidsforhold ?? []).map((forhold) => {
            const cleaned = { ...forhold };
            if (cleaned.erAnsatt === YesOrNo.YES) {
                delete cleaned.sluttetFørSøknadsperiode;
            }
            if (cleaned.erAnsatt === YesOrNo.NO && cleaned.sluttetFørSøknadsperiode === YesOrNo.YES) {
                delete cleaned.timerPerUke;
            }
            return cleaned;
        }),
        frilans,
        selvstendig,
        omsorgsstønad,
        fosterhjemsgodtgjørelse: fosterhjem,
        opptjeningUtland: values.harOpptjeningUtland === YesOrNo.YES ? values.opptjeningUtland : [],
        utenlandskNæring: values.harUtenlandskNæring === YesOrNo.YES ? values.utenlandskNæring : [],
        harVærtEllerErVernepliktig: skalViseVerneplikt(values) ? values.harVærtEllerErVernepliktig : undefined,
    };
};

export const toArbeidssituasjonFormValues = (data?: ArbeidssituasjonSøknadsdata): ArbeidssituasjonFormValues => {
    if (!data) {
        return {};
    }
    const { frilans, selvstendig, omsorgsstønad, fosterhjemsgodtgjørelse: fosterhjem } = data;
    return {
        ansatt_arbeidsforhold: data.arbeidsgivere.map((forhold) => ({
            id: forhold.id,
            navn: forhold.navn,
            organisasjonsnummer: forhold.organisasjonsnummer,
            erAnsatt: toYesOrNo(forhold.erAnsatt),
            sluttetFørSøknadsperiode: toYesOrNo(forhold.sluttetFørSøknadsperiode),
            timerPerUke: toFormDuration(forhold.timerPerUke),
            ansettelsesperioder: forhold.ansettelsesperioder,
        })),
        frilans: {
            harHattInntektSomFrilanser: toYesOrNo(frilans.harInntektSomFrilanser),
            frilanstype: frilans.type as Frilanstype | undefined,
            misterHonorar: toYesOrNo(frilans.misterHonorar),
            startetFørSisteTreHeleMåneder: toYesOrNo(frilans.startetFørSisteTreHeleMåneder),
            startdato: frilans.startdato,
            erFortsattFrilanser: toYesOrNo(frilans.jobberFortsattSomFrilans),
            sluttdato: frilans.sluttdato,
            timerPerUke: toFormDuration(frilans.timerPerUke),
        },
        selvstendig: {
            harHattInntektSomSN: toYesOrNo(selvstendig.harInntektSomSelvstendig),
            harFlereVirksomheter: toYesOrNo(selvstendig.harFlereVirksomheter),
            virksomhet: selvstendig.virksomhet,
            timerPerUke: toFormDuration(selvstendig.timerPerUke),
        },
        omsorgsstønad: {
            mottarOmsorgsstønad: toYesOrNo(omsorgsstønad.mottarOmsorgsstønad),
            mottarOmsorgsstønadIHelePerioden: toYesOrNo(omsorgsstønad.mottarHelePerioden),
            starterUndeveis: toYesOrNo(omsorgsstønad.starterUndeveis),
            startdato: omsorgsstønad.startdato,
            slutterUnderveis: toYesOrNo(omsorgsstønad.slutterUnderveis),
            sluttdato: omsorgsstønad.sluttdato,
            antallTimer: toFormDuration(omsorgsstønad.antallTimerIUken),
        },
        fosterhjemsgodtgjørelse: {
            mottarFosterhjemsgodtgjørelse: toYesOrNo(fosterhjem.mottarFosterhjemsgodtgjørelse),
            erFrikjøptFraJobb: toYesOrNo(fosterhjem.erFrikjøptFraJobb),
            frikjøptBeskrivelse: fosterhjem.frikjøptBeskrivelse,
            mottarFosterhjemsgodtgjørelseIHelePerioden: toYesOrNo(fosterhjem.mottarHelePerioden),
            starterUndeveis: toYesOrNo(fosterhjem.starterUndeveis),
            startdato: fosterhjem.startdato,
            slutterUnderveis: toYesOrNo(fosterhjem.slutterUnderveis),
            sluttdato: fosterhjem.sluttdato,
        },
        harOpptjeningUtland: toYesOrNo(data.harOpptjeningIUtlandet),
        opptjeningUtland: data.opptjeningIUtlandet,
        harUtenlandskNæring: toYesOrNo(data.harUtenlandskNæring),
        utenlandskNæring: data.utenlandskNæring,
        harVærtEllerErVernepliktig: toYesOrNo(data.harVærtEllerErVernepliktig),
    };
};

export const toArbeidssituasjonSøknadsdata = (
    values: ArbeidssituasjonFormValues,
    visNormalarbeidstidForIkkeFrilanser = false,
): ArbeidssituasjonSøknadsdata | undefined => {
    const cleaned = cleanupArbeidssituasjonFormValues(values, visNormalarbeidstidForIkkeFrilanser);
    const { frilans, selvstendig, omsorgsstønad, fosterhjemsgodtgjørelse: fosterhjem } = cleaned;
    const arbeidsforhold = cleaned.ansatt_arbeidsforhold ?? [];
    if (
        !frilans?.harHattInntektSomFrilanser ||
        !selvstendig?.harHattInntektSomSN ||
        !omsorgsstønad?.mottarOmsorgsstønad ||
        !fosterhjem?.mottarFosterhjemsgodtgjørelse ||
        !cleaned.harOpptjeningUtland ||
        !cleaned.harUtenlandskNæring ||
        arbeidsforhold.some((forhold) => !forhold.erAnsatt)
    ) {
        return undefined;
    }

    return {
        arbeidsgivere: arbeidsforhold.map((forhold) => ({
            id: forhold.id,
            navn: forhold.navn,
            organisasjonsnummer: forhold.organisasjonsnummer,
            erAnsatt: yes(forhold.erAnsatt),
            sluttetFørSøknadsperiode:
                forhold.erAnsatt === YesOrNo.NO ? yesOrNoToBoolean(forhold.sluttetFørSøknadsperiode) : undefined,
            timerPerUke: forhold.timerPerUke ? durationToISODuration(forhold.timerPerUke) : undefined,
            ansettelsesperioder: forhold.ansettelsesperioder,
        })),
        frilans: {
            harInntektSomFrilanser: yes(frilans.harHattInntektSomFrilanser),
            type: frilans.frilanstype,
            misterHonorar: yesOrNoToBoolean(frilans.misterHonorar),
            startetFørSisteTreHeleMåneder: yesOrNoToBoolean(frilans.startetFørSisteTreHeleMåneder),
            startdato: frilans.startdato,
            jobberFortsattSomFrilans: yesOrNoToBoolean(frilans.erFortsattFrilanser),
            sluttdato: frilans.sluttdato,
            timerPerUke: frilans.timerPerUke ? durationToISODuration(frilans.timerPerUke) : undefined,
        },
        selvstendig: {
            harInntektSomSelvstendig: yes(selvstendig.harHattInntektSomSN),
            harFlereVirksomheter: yesOrNoToBoolean(selvstendig.harFlereVirksomheter),
            virksomhet: selvstendig.virksomhet,
            timerPerUke: selvstendig.timerPerUke ? durationToISODuration(selvstendig.timerPerUke) : undefined,
        },
        omsorgsstønad: {
            mottarOmsorgsstønad: yes(omsorgsstønad.mottarOmsorgsstønad),
            mottarHelePerioden: yesOrNoToBoolean(omsorgsstønad.mottarOmsorgsstønadIHelePerioden),
            antallTimerIUken: omsorgsstønad.antallTimer
                ? durationToISODuration(omsorgsstønad.antallTimer)
                : undefined,
            starterUndeveis: yesOrNoToBoolean(omsorgsstønad.starterUndeveis),
            startdato: omsorgsstønad.startdato,
            slutterUnderveis: yesOrNoToBoolean(omsorgsstønad.slutterUnderveis),
            sluttdato: omsorgsstønad.sluttdato,
        },
        fosterhjemsgodtgjørelse: {
            mottarFosterhjemsgodtgjørelse: yes(fosterhjem.mottarFosterhjemsgodtgjørelse),
            erFrikjøptFraJobb: yesOrNoToBoolean(fosterhjem.erFrikjøptFraJobb),
            frikjøptBeskrivelse: fosterhjem.frikjøptBeskrivelse,
            mottarHelePerioden: yesOrNoToBoolean(fosterhjem.mottarFosterhjemsgodtgjørelseIHelePerioden),
            starterUndeveis: yesOrNoToBoolean(fosterhjem.starterUndeveis),
            startdato: fosterhjem.startdato,
            slutterUnderveis: yesOrNoToBoolean(fosterhjem.slutterUnderveis),
            sluttdato: fosterhjem.sluttdato,
        },
        harOpptjeningIUtlandet: yesOrNoToBoolean(cleaned.harOpptjeningUtland),
        opptjeningIUtlandet: cleaned.opptjeningUtland ?? [],
        harUtenlandskNæring: yesOrNoToBoolean(cleaned.harUtenlandskNæring),
        utenlandskNæring: cleaned.utenlandskNæring ?? [],
        harVærtEllerErVernepliktig: yesOrNoToBoolean(cleaned.harVærtEllerErVernepliktig),
    };
};
