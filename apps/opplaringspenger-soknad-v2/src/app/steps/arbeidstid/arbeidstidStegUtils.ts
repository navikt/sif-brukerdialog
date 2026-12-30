import {
    type ArbeidIPeriodeSøknadsdata,
    type ArbeidssituasjonSøknadsdata,
    type ArbeidstidSøknadsdata,
    JobberIPeriodeSvar,
    type Periode,
    type Søknadsdata,
} from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import {
    durationToDecimalDuration,
    durationToISODuration,
    getDatesInDateRange,
    getMonthsInDateRange,
    getWeekDateRange,
    getWeeksInDateRange,
    isDateWeekDay,
    type ISODate,
    ISODurationToDuration,
} from '@sif/utils';

import type {
    ArbeidIPeriodeFormValues,
    ArbeidstidAktivitet,
    ArbeidstidAktivitetFormValue,
    ArbeidstidFormValues,
} from './types';

export const getArbeidstidsdatoer = (søknadsdatoer: ISODate[]): ISODate[] => søknadsdatoer.filter(isDateWeekDay);

const toArbeidIPeriodeFormValues = (data?: ArbeidIPeriodeSøknadsdata): ArbeidIPeriodeFormValues | undefined => {
    if (!data) {
        return undefined;
    }
    if (data.jobberIPerioden !== JobberIPeriodeSvar.redusert) {
        return { jobberIPerioden: data.jobberIPerioden };
    }
    return {
        jobberIPerioden: data.jobberIPerioden,
        enkeltdager: Object.fromEntries(
            Object.entries(data.enkeltdager).map(([dato, duration]) => [dato, ISODurationToDuration(duration)]),
        ),
    };
};

export const getArbeidstidAktiviteter = (
    arbeidssituasjon: ArbeidssituasjonSøknadsdata,
    søknadsperiode?: Periode,
): ArbeidstidAktivitet[] => {
    const aktiviteter: ArbeidstidAktivitet[] = [];
    Object.entries(arbeidssituasjon.arbeidsgivere ?? {}).forEach(([id, arbeidsgiver]) => {
        if (arbeidsgiver.erAnsattISøknadsperiode) {
            aktiviteter.push({
                id,
                type: 'ANSATT',
                navn: arbeidsgiver.arbeidsgiver.navn,
                normalarbeidstid: durationToDecimalDuration(
                    ISODurationToDuration(arbeidsgiver.jobberNormaltTimer),
                ),
                fieldPrefix: `ansattArbeidstid.${aktiviteter.length}`,
            });
        }
    });

    const frilans = arbeidssituasjon.frilans;
    if (frilans.type === 'pågående' || frilans.type === 'sluttetISøknadsperiode') {
        const sluttdato = frilans.type === 'sluttetISøknadsperiode' ? frilans.sluttdato : undefined;
        const periode = søknadsperiode && getOverlapp(søknadsperiode, frilans.startdato, sluttdato);
        if (!søknadsperiode || periode) {
            aktiviteter.push({
                id: 'frilans',
                type: 'FRILANSER',
                normalarbeidstid: durationToDecimalDuration(ISODurationToDuration(frilans.jobberNormaltTimer)),
                periode,
                fieldPrefix: 'frilansArbeidstid',
            });
        }
    }
    const selvstendig = arbeidssituasjon.selvstendig;
    if (selvstendig.type === 'erSN') {
        const periode =
            søknadsperiode &&
            getOverlapp(søknadsperiode, selvstendig.virksomhet.fraOgMed, selvstendig.virksomhet.tilOgMed);
        if (!søknadsperiode || periode) {
            aktiviteter.push({
                id: 'selvstendig',
                type: 'SELVSTENDIG',
                normalarbeidstid: durationToDecimalDuration(ISODurationToDuration(selvstendig.jobberNormaltTimer)),
                periode,
                fieldPrefix: 'selvstendigArbeidstid',
            });
        }
    }
    return aktiviteter;
};

/** Som v1: frilans og SN vises bare når de overlapper søknadsperioden, og bare for overlappet. */
const getOverlapp = (søknadsperiode: Periode, startdato: ISODate, sluttdato?: ISODate): Periode | undefined => {
    if (startdato > søknadsperiode.tilOgMed || (sluttdato && sluttdato < søknadsperiode.fraOgMed)) {
        return undefined;
    }
    return {
        fraOgMed: startdato > søknadsperiode.fraOgMed ? startdato : søknadsperiode.fraOgMed,
        tilOgMed: sluttdato && sluttdato < søknadsperiode.tilOgMed ? sluttdato : søknadsperiode.tilOgMed,
    };
};

export const getAktivitetsdatoer = (aktivitet: ArbeidstidAktivitet, datoer: ISODate[]): ISODate[] => {
    const { periode } = aktivitet;
    return periode ? datoer.filter((dato) => dato >= periode.fraOgMed && dato <= periode.tilOgMed) : datoer;
};

export type Arbeidsuke = {
    mandag: ISODate;
    dager: Array<{ dato: ISODate; erSøktFor: boolean }>;
};

/**
 * Samme visning som v1: ukene deles ved månedsskifte og viser mandag til fredag fram til uke- og
 * månedsslutt. Dager det ikke er søkt for, vises som deaktiverte. Uker uten søkte dager vises ikke.
 */
export const getArbeidsuker = (periode: Periode, datoer: ISODate[]): Arbeidsuke[] =>
    getMonthsInDateRange({ from: periode.fraOgMed, to: periode.tilOgMed })
        .flatMap((måned) => getWeeksInDateRange(måned))
        .map((uke) => {
            const { from: mandag } = getWeekDateRange(uke.from, true);
            const dager = getDatesInDateRange({ from: mandag, to: uke.to }, true).map((dato) => ({
                dato,
                erSøktFor: dato >= uke.from && datoer.includes(dato),
            }));
            return { mandag, dager };
        })
        .filter(({ dager }) => dager.some(({ erSøktFor }) => erSøktFor));

const getLagretArbeidIPeriode = (data: ArbeidstidSøknadsdata | undefined, aktivitet: ArbeidstidAktivitet) => {
    switch (aktivitet.type) {
        case 'ANSATT':
            return data?.arbeidsgivere?.[aktivitet.id]?.arbeidIPeriode;
        case 'FRILANSER':
            return data?.frilans;
        case 'SELVSTENDIG':
            return data?.selvstendig;
    }
};

/**
 * Skjemaet lagrer ikke id på ansatt-radene. De slås derfor opp med indeksen i aktivitetene skjemaet
 * ble laget for (context), slik at en kladd fortsatt treffer riktig arbeidsgiver.
 */
const getAktivitetFormValue = (
    values: Partial<ArbeidstidFormValues>,
    aktivitet: ArbeidstidAktivitet,
    aktiviteter: ArbeidstidAktivitet[],
) => {
    switch (aktivitet.type) {
        case 'ANSATT': {
            const index = (values.context?.aktiviteter ?? aktiviteter)
                .filter(({ type }) => type === 'ANSATT')
                .findIndex(({ id }) => id === aktivitet.id);
            return index === -1 ? undefined : values.ansattArbeidstid?.[index];
        }
        case 'FRILANSER':
            return values.frilansArbeidstid;
        case 'SELVSTENDIG':
            return values.selvstendigArbeidstid;
    }
};

const cleanupArbeidIPeriode = (
    values: ArbeidIPeriodeFormValues | undefined,
    datoer: ISODate[],
): ArbeidIPeriodeFormValues => {
    if (values?.jobberIPerioden !== JobberIPeriodeSvar.redusert) {
        return values?.jobberIPerioden ? { jobberIPerioden: values.jobberIPerioden } : {};
    }
    return {
        jobberIPerioden: values.jobberIPerioden,
        enkeltdager: Object.fromEntries(
            datoer.flatMap((dato) => (values.enkeltdager?.[dato] ? [[dato, values.enkeltdager[dato]]] : [])),
        ),
    };
};

/** Lager skjemaverdier for aktivitetene. Arbeidstid utenfor aktivitetens datoer fjernes. */
const toFormValues = (
    aktiviteter: ArbeidstidAktivitet[],
    søknadsdatoer: ISODate[],
    context: ArbeidstidFormValues['context'],
    getArbeidIPeriode: (aktivitet: ArbeidstidAktivitet) => ArbeidIPeriodeFormValues | undefined,
): ArbeidstidFormValues => {
    const toAktivitetFormValue = (aktivitet: ArbeidstidAktivitet): ArbeidstidAktivitetFormValue => ({
        id: aktivitet.id,
        navn: aktivitet.navn,
        jobberNormaltTimer: aktivitet.normalarbeidstid,
        arbeidIPeriode: cleanupArbeidIPeriode(
            getArbeidIPeriode(aktivitet),
            getAktivitetsdatoer(aktivitet, søknadsdatoer),
        ),
    });
    const frilans = aktiviteter.find(({ type }) => type === 'FRILANSER');
    const selvstendig = aktiviteter.find(({ type }) => type === 'SELVSTENDIG');
    return {
        context,
        ansattArbeidstid: aktiviteter.filter(({ type }) => type === 'ANSATT').map(toAktivitetFormValue),
        frilansArbeidstid: frilans && toAktivitetFormValue(frilans),
        selvstendigArbeidstid: selvstendig && toAktivitetFormValue(selvstendig),
    };
};

export const cleanupArbeidstidFormValues = (
    values: Partial<ArbeidstidFormValues>,
    aktiviteter: ArbeidstidAktivitet[],
    søknadsdatoer: ISODate[],
): ArbeidstidFormValues =>
    toFormValues(
        aktiviteter,
        søknadsdatoer,
        values.context,
        (aktivitet) => getAktivitetFormValue(values, aktivitet, aktiviteter)?.arbeidIPeriode,
    );

export const toArbeidstidFormValues = (
    data: ArbeidstidSøknadsdata | undefined,
    aktiviteter: ArbeidstidAktivitet[],
    søknadsdatoer: ISODate[],
): ArbeidstidFormValues =>
    toFormValues(aktiviteter, søknadsdatoer, { aktiviteter, søknadsdatoer }, (aktivitet) =>
        toArbeidIPeriodeFormValues(getLagretArbeidIPeriode(data, aktivitet)),
    );

const toArbeidIPeriodeSøknadsdata = (
    values: ArbeidIPeriodeFormValues | undefined,
): ArbeidIPeriodeSøknadsdata | undefined => {
    switch (values?.jobberIPerioden) {
        case JobberIPeriodeSvar.heltFravær:
        case JobberIPeriodeSvar.somVanlig:
            return { jobberIPerioden: values.jobberIPerioden };
        case JobberIPeriodeSvar.redusert:
            return values.enkeltdager
                ? {
                      jobberIPerioden: values.jobberIPerioden,
                      enkeltdager: Object.fromEntries(
                          Object.entries(values.enkeltdager).map(([dato, duration]) => [
                              dato,
                              durationToISODuration(duration),
                          ]),
                      ),
                  }
                : undefined;
        case undefined:
            return undefined;
    }
};

export const toArbeidstidSøknadsdata = (
    rawValues: ArbeidstidFormValues,
    aktiviteter: ArbeidstidAktivitet[],
    søknadsdatoer: ISODate[],
): ArbeidstidSøknadsdata | undefined => {
    const values = cleanupArbeidstidFormValues(rawValues, aktiviteter, søknadsdatoer);
    const data: ArbeidstidSøknadsdata = {};

    for (const aktivitet of aktiviteter) {
        const arbeidIPeriode = toArbeidIPeriodeSøknadsdata(
            getAktivitetFormValue(values, aktivitet, aktiviteter)?.arbeidIPeriode,
        );
        if (!arbeidIPeriode) {
            return undefined;
        }
        if (aktivitet.type === 'ANSATT') {
            data.arbeidsgivere ??= {};
            data.arbeidsgivere[aktivitet.id] = { navn: aktivitet.navn, arbeidIPeriode };
        } else if (aktivitet.type === 'FRILANSER') {
            data.frilans = arbeidIPeriode;
        } else {
            data.selvstendig = arbeidIPeriode;
        }
    }
    return data;
};

export const harKunValgtJobberSomNormalt = (values: ArbeidstidFormValues): boolean => {
    const perioder = [
        ...(values.ansattArbeidstid ?? []).map(({ arbeidIPeriode }) => arbeidIPeriode),
        values.frilansArbeidstid?.arbeidIPeriode,
        values.selvstendigArbeidstid?.arbeidIPeriode,
    ].filter((item): item is ArbeidIPeriodeFormValues => item !== undefined);
    return (
        perioder.length > 0 && perioder.every(({ jobberIPerioden }) => jobberIPerioden === JobberIPeriodeSvar.somVanlig)
    );
};

/**
 * Samme regel som stegkonfigurasjonen i v1. Frilans som slutter samme dag som kurset starter,
 * gir ikke eget arbeidstidssteg, men vises i steget hvis det vises av andre grunner.
 */
export const skalViseArbeidstid = (data: Søknadsdata): boolean => {
    const arbeidssituasjon = data[SøknadStepId.ARBEIDSSITUASJON];
    if (!arbeidssituasjon) {
        return false;
    }
    const søknadsperiode = data[SøknadStepId.KURS]?.søknadsperiode;
    const { frilans, selvstendig, arbeidsgivere } = arbeidssituasjon;
    return (
        selvstendig.type === 'erSN' ||
        frilans.type === 'pågående' ||
        (frilans.type === 'sluttetISøknadsperiode' &&
            (!søknadsperiode || frilans.sluttdato > søknadsperiode.fraOgMed)) ||
        Object.values(arbeidsgivere ?? {}).some(({ erAnsattISøknadsperiode }) => erAnsattISøknadsperiode)
    );
};
