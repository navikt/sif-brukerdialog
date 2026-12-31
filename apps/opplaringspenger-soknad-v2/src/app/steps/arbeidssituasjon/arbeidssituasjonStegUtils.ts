import {
    type ArbeidAnsattSøknadsdata,
    type Arbeidsgiver,
    ArbeidsgiverType,
    type ArbeidssituasjonSøknadsdata,
    type FrilansSøknadsdata,
    type SelvstendigSøknadsdata,
} from '@app/types/Soknadsdata';
import type { Arbeidsgivere } from '@sif/api/k9-brukerdialog-prosessering';
import { YesOrNo } from '@sif/rhf';
import {
    type Duration,
    durationToISODuration,
    ISODuration,
    ISODurationToDuration,
    yesOrNoIsAnswered,
    yesOrNoToBoolean,
} from '@sif/utils';

import type { AnsattFormValue, ArbeidssituasjonFormValues, FrilansFormValue } from './types';

const toYesOrNo = (value?: boolean) => (value === undefined ? undefined : value ? YesOrNo.YES : YesOrNo.NO);
const getISODurationFromFormDuration = (value?: Partial<Duration>): ISODuration | undefined => {
    if (!value || (!value.hours && !value.minutes)) {
        return undefined;
    }
    return durationToISODuration(value);
};

export const harFrilansoppdrag = (frilansoppdrag?: Arbeidsgiver[]) => (frilansoppdrag?.length ?? 0) > 0;

const overlapperFrilansperioden = (
    periode: { fraOgMed: string; tilOgMed: string },
    startdato: string,
    sluttdato?: string,
) => startdato <= periode.tilOgMed && (!sluttdato || sluttdato >= periode.fraOgMed);

export const erFrilanserISøknadsperiode = (
    periode: { fraOgMed: string; tilOgMed: string },
    frilans: FrilansFormValue,
    frilansoppdrag?: Arbeidsgiver[],
) => {
    if (!frilans.startdato) {
        return false;
    }
    if (frilans.jobberFortsattSomFrilans === YesOrNo.YES) {
        return true;
    }
    return (
        frilans.jobberFortsattSomFrilans === YesOrNo.NO &&
        (harFrilansoppdrag(frilansoppdrag) || frilans.harHattInntektSomFrilanser === YesOrNo.YES) &&
        overlapperFrilansperioden(periode, frilans.startdato, frilans.sluttdato)
    );
};

export const skalViseVerneplikt = (
    values: ArbeidssituasjonFormValues,
    periode: { fraOgMed: string; tilOgMed: string },
): boolean => {
    const selvstendig = values.selvstendig;
    if (!yesOrNoIsAnswered(selvstendig?.harHattInntektSomSN) || selvstendig?.harHattInntektSomSN === YesOrNo.YES) {
        return false;
    }

    // Samme regel som v1 (visVernepliktSpørsmål): bare et «ja» på frilans kan skjule spørsmålet.
    const frilans = values.frilans ?? {};
    if (!yesOrNoIsAnswered(frilans.harHattInntektSomFrilanser) && !harFrilansoppdrag(values.frilansoppdrag)) {
        return false;
    }
    if (frilans.harHattInntektSomFrilanser === YesOrNo.YES) {
        const erFrilanser =
            frilans.jobberFortsattSomFrilans === YesOrNo.YES ||
            (!!frilans.startdato && overlapperFrilansperioden(periode, frilans.startdato, frilans.sluttdato));
        if (erFrilanser) {
            return false;
        }
    }

    const ansatt = values.ansatt_arbeidsforhold ?? [];
    return ansatt.every(({ erAnsatt }) => erAnsatt === YesOrNo.NO);
};

export const syncArbeidsgivere = (
    arbeidsgivere: Arbeidsgivere,
    eksisterende: AnsattFormValue[] = [],
): { ansatt: AnsattFormValue[]; frilansoppdrag: Arbeidsgiver[] } => ({
    ansatt: [...new Set(arbeidsgivere.organisasjoner.map(({ organisasjonsnummer }) => organisasjonsnummer))].map(
        (id) => {
            const perioder = arbeidsgivere.organisasjoner.filter(
                ({ organisasjonsnummer }) => organisasjonsnummer === id,
            );
            const draft = eksisterende.find(({ arbeidsgiver }) => arbeidsgiver.id === id);
            return {
                arbeidsgiver: {
                    id,
                    type: ArbeidsgiverType.ORGANISASJON,
                    navn: perioder[0].navn || id,
                    organisasjonsnummer: id,
                    ansattFom: perioder.find(({ ansattFom }) => !!ansattFom)?.ansattFom,
                    ansattTom: perioder.find(({ ansattTom }) => !!ansattTom)?.ansattTom,
                },
                erAnsatt: draft?.erAnsatt,
                jobberNormaltTimer: draft?.jobberNormaltTimer,
            };
        },
    ),
    frilansoppdrag: (arbeidsgivere.frilansoppdrag ?? []).map((oppdrag) => ({
        id: oppdrag.offentligIdent || oppdrag.organisasjonsnummer || 'ukjent',
        type: ArbeidsgiverType.FRILANSOPPDRAG,
        navn: oppdrag.navn || 'Frilansoppdrag',
        organisasjonsnummer: oppdrag.organisasjonsnummer ?? undefined,
        offentligIdent: oppdrag.offentligIdent ?? undefined,
        ansattFom: oppdrag.ansattFom,
        ansattTom: oppdrag.ansattTom,
    })),
});

export const toArbeidssituasjonFormValues = (data?: ArbeidssituasjonSøknadsdata): ArbeidssituasjonFormValues => {
    if (!data) {
        return {};
    }
    return {
        ansatt_arbeidsforhold: Object.entries(data.arbeidsgivere ?? {}).map(([id, forhold]) => ({
            arbeidsgiver: forhold.arbeidsgiver.id === id ? forhold.arbeidsgiver : { ...forhold.arbeidsgiver, id },
            erAnsatt: forhold.erAnsattISøknadsperiode ? YesOrNo.YES : YesOrNo.NO,
            jobberNormaltTimer: ISODurationToDuration(forhold.jobberNormaltTimer),
        })),
        frilansoppdrag: data.frilansoppdrag,
        frilans:
            data.frilans.type === 'erIkkeFrilanser'
                ? { harHattInntektSomFrilanser: YesOrNo.NO }
                : {
                      harHattInntektSomFrilanser: YesOrNo.YES,
                      startdato: data.frilans.startdato,
                      jobberFortsattSomFrilans: data.frilans.type === 'pågående' ? YesOrNo.YES : YesOrNo.NO,
                      sluttdato: data.frilans.type === 'pågående' ? undefined : data.frilans.sluttdato,
                      jobberNormaltTimer:
                          data.frilans.type === 'sluttetFørSøknadsperiode'
                              ? undefined
                              : ISODurationToDuration(data.frilans.jobberNormaltTimer),
                  },
        selvstendig:
            data.selvstendig.type === 'erIkkeSN'
                ? { harHattInntektSomSN: YesOrNo.NO }
                : {
                      harHattInntektSomSN: YesOrNo.YES,
                      harFlereVirksomheter: data.selvstendig.harFlereVirksomheter ? YesOrNo.YES : YesOrNo.NO,
                      virksomhet: data.selvstendig.virksomhet,
                      jobberNormaltTimer: ISODurationToDuration(data.selvstendig.jobberNormaltTimer),
                  },
        harOpptjeningUtland: data.opptjeningUtland.type === 'harOpptjeningUtland' ? YesOrNo.YES : YesOrNo.NO,
        opptjeningUtland:
            data.opptjeningUtland.type === 'harOpptjeningUtland'
                ? data.opptjeningUtland.opptjeningUtland
                : [],
        harUtenlandskNæring: data.utenlandskNæring.type === 'harUtenlandskNæring' ? YesOrNo.YES : YesOrNo.NO,
        utenlandskNæring:
            data.utenlandskNæring.type === 'harUtenlandskNæring'
                ? data.utenlandskNæring.utenlandskNæring
                : [],
        harVærtEllerErVernepliktig: toYesOrNo(data.harVærtEllerErVernepliktig),
    };
};

const cleanupFrilans = (
    frilans: FrilansFormValue,
    periode: { fraOgMed: string; tilOgMed: string },
    frilansoppdrag?: Arbeidsgiver[],
): FrilansFormValue => {
    if (frilans.harHattInntektSomFrilanser === YesOrNo.NO && !harFrilansoppdrag(frilansoppdrag)) {
        return { harHattInntektSomFrilanser: YesOrNo.NO };
    }
    return {
        ...frilans,
        sluttdato: frilans.jobberFortsattSomFrilans === YesOrNo.YES ? undefined : frilans.sluttdato,
        jobberNormaltTimer: erFrilanserISøknadsperiode(periode, frilans, frilansoppdrag)
            ? frilans.jobberNormaltTimer
            : undefined,
    };
};

export const cleanupArbeidssituasjonFormValues = (
    values: ArbeidssituasjonFormValues,
    periode: { fraOgMed: string; tilOgMed: string },
): ArbeidssituasjonFormValues => ({
    ...values,
    ansatt_arbeidsforhold: values.ansatt_arbeidsforhold?.map((forhold) =>
        yesOrNoIsAnswered(forhold.erAnsatt) ? forhold : { ...forhold, jobberNormaltTimer: undefined },
    ),
    frilans: values.frilans && cleanupFrilans(values.frilans, periode, values.frilansoppdrag),
    selvstendig:
        values.selvstendig?.harHattInntektSomSN === YesOrNo.NO
            ? { harHattInntektSomSN: YesOrNo.NO }
            : values.selvstendig,
    opptjeningUtland: values.harOpptjeningUtland === YesOrNo.YES ? values.opptjeningUtland : [],
    utenlandskNæring: values.harUtenlandskNæring === YesOrNo.YES ? values.utenlandskNæring : [],
    harVærtEllerErVernepliktig: skalViseVerneplikt(values, periode) ? values.harVærtEllerErVernepliktig : undefined,
});

const toArbeidsgivereSøknadsdata = (
    ansatt: AnsattFormValue[] = [],
): Record<string, ArbeidAnsattSøknadsdata> | undefined => {
    const result: Record<string, ArbeidAnsattSøknadsdata> = {};
    for (const forhold of ansatt) {
        const jobberNormaltTimer = getISODurationFromFormDuration(forhold.jobberNormaltTimer);
        if (jobberNormaltTimer === undefined || !yesOrNoIsAnswered(forhold.erAnsatt)) {
            continue;
        }
        result[forhold.arbeidsgiver.id] = {
            erAnsattISøknadsperiode: forhold.erAnsatt === YesOrNo.YES,
            jobberNormaltTimer,
            arbeidsgiver: forhold.arbeidsgiver,
        };
    }
    return Object.keys(result).length > 0 ? result : undefined;
};

const toFrilansSøknadsdata = (
    values: ArbeidssituasjonFormValues,
    periode: { fraOgMed: string; tilOgMed: string },
): FrilansSøknadsdata | undefined => {
    const frilans = values.frilans;
    if (!frilans) {
        return undefined;
    }
    if (frilans.harHattInntektSomFrilanser === YesOrNo.NO && !harFrilansoppdrag(values.frilansoppdrag)) {
        return { type: 'erIkkeFrilanser' };
    }
    if (!frilans.startdato || !yesOrNoIsAnswered(frilans.jobberFortsattSomFrilans)) {
        return undefined;
    }
    if (!erFrilanserISøknadsperiode(periode, frilans, values.frilansoppdrag)) {
        if (
            harFrilansoppdrag(values.frilansoppdrag) &&
            frilans.jobberFortsattSomFrilans === YesOrNo.NO &&
            frilans.sluttdato
        ) {
            return { type: 'sluttetFørSøknadsperiode', startdato: frilans.startdato, sluttdato: frilans.sluttdato };
        }
        return undefined;
    }
    const jobberNormaltTimer = getISODurationFromFormDuration(frilans.jobberNormaltTimer);
    if (jobberNormaltTimer === undefined) {
        return undefined;
    }
    if (frilans.jobberFortsattSomFrilans === YesOrNo.NO && frilans.sluttdato) {
        return {
            type: 'sluttetISøknadsperiode',
            startdato: frilans.startdato,
            sluttdato: frilans.sluttdato,
            jobberNormaltTimer,
        };
    }
    return { type: 'pågående', startdato: frilans.startdato, jobberNormaltTimer };
};

const toSelvstendigSøknadsdata = (
    values: ArbeidssituasjonFormValues,
    periode: { fraOgMed: string; tilOgMed: string },
): SelvstendigSøknadsdata | undefined => {
    const selvstendig = values.selvstendig;
    if (selvstendig?.harHattInntektSomSN === YesOrNo.NO) {
        return { type: 'erIkkeSN' };
    }
    if (
        !selvstendig?.virksomhet ||
        !yesOrNoIsAnswered(selvstendig.harFlereVirksomheter) ||
        (selvstendig.virksomhet.tom && selvstendig.virksomhet.tom < periode.fraOgMed) ||
        selvstendig.virksomhet.fom > periode.tilOgMed
    ) {
        return undefined;
    }
    const jobberNormaltTimer = getISODurationFromFormDuration(selvstendig.jobberNormaltTimer);
    if (jobberNormaltTimer === undefined) {
        return undefined;
    }
    return {
        type: 'erSN',
        harFlereVirksomheter: selvstendig.harFlereVirksomheter === YesOrNo.YES,
        virksomhet: selvstendig.virksomhet,
        jobberNormaltTimer,
    };
};

export const toArbeidssituasjonSøknadsdata = (
    rawValues: ArbeidssituasjonFormValues,
    periode: { fraOgMed: string; tilOgMed: string },
): ArbeidssituasjonSøknadsdata | undefined => {
    const values = cleanupArbeidssituasjonFormValues(rawValues, periode);
    const frilans = toFrilansSøknadsdata(values, periode);
    const selvstendig = toSelvstendigSøknadsdata(values, periode);
    if (
        !frilans ||
        !selvstendig ||
        !values.harOpptjeningUtland ||
        !values.harUtenlandskNæring ||
        (values.ansatt_arbeidsforhold ?? []).some(({ erAnsatt, jobberNormaltTimer }) => {
            return !erAnsatt || getISODurationFromFormDuration(jobberNormaltTimer) === undefined;
        })
    ) {
        return undefined;
    }

    return {
        arbeidsgivere: toArbeidsgivereSøknadsdata(values.ansatt_arbeidsforhold),
        frilansoppdrag: values.frilansoppdrag ?? [],
        frilans,
        selvstendig,
        opptjeningUtland:
            values.harOpptjeningUtland === YesOrNo.YES
                ? {
                      type: 'harOpptjeningUtland',
                      opptjeningUtland: values.opptjeningUtland ?? [],
                  }
                : { type: 'harIkkeOpptjeningUtland' },
        utenlandskNæring:
            values.harUtenlandskNæring === YesOrNo.YES
                ? {
                      type: 'harUtenlandskNæring',
                      utenlandskNæring: values.utenlandskNæring ?? [],
                  }
                : { type: 'harIkkeUtenlandskNæring' },
        harVærtEllerErVernepliktig: yesOrNoToBoolean(values.harVærtEllerErVernepliktig),
    };
};
