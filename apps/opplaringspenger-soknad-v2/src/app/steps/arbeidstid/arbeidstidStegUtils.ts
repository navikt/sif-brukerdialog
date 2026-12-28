import {
    type ArbeidIPeriodeSøknadsdata,
    ArbeidIPeriodeType,
    type ArbeidssituasjonSøknadsdata,
    type ArbeidstidSøknadsdata,
    type Søknadsdata,
} from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import {
    durationToISODuration,
    getDatesInDateRange,
    getMonthsInDateRange,
    getWeekDateRange,
    getWeeksInDateRange,
    isDateWeekDay,
    isISODate,
    type ISODate,
    ISODurationToDuration,
} from '@sif/utils';

import {
    type ArbeidIPeriodeFormValues,
    type ArbeidstidAktivitet,
    type ArbeidstidAktivitetFormValue,
    type ArbeidstidFormValues,
    JobberIPeriodeSvar,
} from './types';

export const getArbeidstidsdatoer = (søknadsdatoer: string[]): ISODate[] =>
    søknadsdatoer.filter(isISODate).filter(isDateWeekDay);

const toArbeidIPeriodeFormValues = (data?: ArbeidIPeriodeSøknadsdata): ArbeidIPeriodeFormValues | undefined => {
    if (!data) {
        return undefined;
    }
    switch (data.type) {
        case ArbeidIPeriodeType.ARBEIDER_IKKE:
            return { jobberIPerioden: JobberIPeriodeSvar.heltFravær };
        case ArbeidIPeriodeType.ARBEIDER_VANLIG:
            return { jobberIPerioden: JobberIPeriodeSvar.somVanlig };
        case ArbeidIPeriodeType.ARBEIDER_ULIKE_UKER_TIMER:
            return {
                jobberIPerioden: JobberIPeriodeSvar.redusert,
                enkeltdager: Object.fromEntries(
                    Object.entries(data.enkeltdager).map(([dato, duration]) => [dato, ISODurationToDuration(duration)]),
                ),
            };
    }
    return undefined;
};

export const getArbeidstidAktiviteter = (
    arbeidssituasjon: ArbeidssituasjonSøknadsdata,
    søknadsperiode?: { fraOgMed: string; tilOgMed: string },
): ArbeidstidAktivitet[] => {
    const aktiviteter: ArbeidstidAktivitet[] = [];
    Object.entries(arbeidssituasjon.arbeidsgivere ?? {}).forEach(([id, arbeidsgiver]) => {
        if (arbeidsgiver.erAnsattISøknadsperiode) {
            aktiviteter.push({
                id,
                type: 'ANSATT',
                navn: arbeidsgiver.arbeidsgiver.navn,
                normalarbeidstid: arbeidsgiver.jobberNormaltTimer,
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
                normalarbeidstid: frilans.jobberNormaltTimer,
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
                normalarbeidstid: selvstendig.jobberNormaltTimer,
                periode,
                fieldPrefix: 'selvstendigArbeidstid',
            });
        }
    }
    return aktiviteter;
};

/** Som v1: frilans og SN vises bare når de overlapper søknadsperioden, og bare for overlappet. */
const getOverlapp = (
    søknadsperiode: { fraOgMed: string; tilOgMed: string },
    startdato: string,
    sluttdato?: string,
): ArbeidstidAktivitet['periode'] => {
    if (startdato > søknadsperiode.tilOgMed || (sluttdato && sluttdato < søknadsperiode.fraOgMed)) {
        return undefined;
    }
    return {
        fraOgMed: startdato > søknadsperiode.fraOgMed ? startdato : søknadsperiode.fraOgMed,
        tilOgMed: sluttdato && sluttdato < søknadsperiode.tilOgMed ? sluttdato : søknadsperiode.tilOgMed,
    };
};

export const getAktivitetsdatoer = <T extends string>(aktivitet: ArbeidstidAktivitet, datoer: T[]): T[] => {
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
export const getArbeidsuker = (periode: { fraOgMed: string; tilOgMed: string }, datoer: ISODate[]): Arbeidsuke[] =>
    getMonthsInDateRange({ from: periode.fraOgMed as ISODate, to: periode.tilOgMed as ISODate })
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

const toAktivitetFormValue = (
    aktivitet: ArbeidstidAktivitet,
    data?: ArbeidstidSøknadsdata,
): ArbeidstidAktivitetFormValue => ({
    id: aktivitet.id,
    navn: aktivitet.navn,
    jobberNormaltTimer: aktivitet.normalarbeidstid,
    arbeidIPeriode: toArbeidIPeriodeFormValues(getLagretArbeidIPeriode(data, aktivitet)),
});

const getAktivitetFormValue = (values: Partial<ArbeidstidFormValues>, aktivitet: ArbeidstidAktivitet) => {
    switch (aktivitet.type) {
        case 'ANSATT': {
            const lagretAktivitet = values.context?.aktiviteter.find(
                (item) => item.type === 'ANSATT' && item.id === aktivitet.id,
            );
            if (values.context && !lagretAktivitet) {
                return undefined;
            }
            const fieldPrefix = lagretAktivitet?.fieldPrefix ?? aktivitet.fieldPrefix;
            return values.ansattArbeidstid?.[Number(fieldPrefix.slice('ansattArbeidstid.'.length))];
        }
        case 'FRILANSER':
            return values.frilansArbeidstid;
        case 'SELVSTENDIG':
            return values.selvstendigArbeidstid;
    }
};

const cleanupArbeidIPeriode = (
    values: ArbeidIPeriodeFormValues | undefined,
    søknadsdatoer: string[],
): ArbeidIPeriodeFormValues => {
    if (values?.jobberIPerioden !== JobberIPeriodeSvar.redusert) {
        return values?.jobberIPerioden ? { jobberIPerioden: values.jobberIPerioden } : {};
    }
    return {
        jobberIPerioden: values.jobberIPerioden,
        enkeltdager: Object.fromEntries(
            søknadsdatoer.flatMap((dato) => (values.enkeltdager?.[dato] ? [[dato, values.enkeltdager[dato]]] : [])),
        ),
    };
};

export const cleanupArbeidstidFormValues = (
    values: Partial<ArbeidstidFormValues>,
    aktiviteter: ArbeidstidAktivitet[],
    søknadsdatoer: string[],
): ArbeidstidFormValues => {
    const ansattArbeidstid = aktiviteter
        .filter(({ type }) => type === 'ANSATT')
        .map((aktivitet) => {
            const value = getAktivitetFormValue(values, aktivitet);
            return {
                id: aktivitet.id,
                navn: aktivitet.navn,
                jobberNormaltTimer: aktivitet.normalarbeidstid,
                arbeidIPeriode: cleanupArbeidIPeriode(
                    value?.arbeidIPeriode,
                    getAktivitetsdatoer(aktivitet, søknadsdatoer),
                ),
            };
        });
    const frilans = aktiviteter.find(({ type }) => type === 'FRILANSER');
    const selvstendig = aktiviteter.find(({ type }) => type === 'SELVSTENDIG');
    const cleanAktivitet = (aktivitet?: ArbeidstidAktivitet) =>
        aktivitet
            ? {
                  id: aktivitet.id,
                  jobberNormaltTimer: aktivitet.normalarbeidstid,
                  arbeidIPeriode: cleanupArbeidIPeriode(
                      getAktivitetFormValue(values, aktivitet)?.arbeidIPeriode,
                      getAktivitetsdatoer(aktivitet, søknadsdatoer),
                  ),
              }
            : undefined;
    return {
        context: values.context,
        ansattArbeidstid,
        frilansArbeidstid: cleanAktivitet(frilans),
        selvstendigArbeidstid: cleanAktivitet(selvstendig),
    };
};

export const toArbeidstidFormValues = (
    data: ArbeidstidSøknadsdata | undefined,
    aktiviteter: ArbeidstidAktivitet[],
    søknadsdatoer: string[],
): ArbeidstidFormValues =>
    cleanupArbeidstidFormValues(
        {
            context: { aktiviteter, søknadsdatoer },
            ansattArbeidstid: aktiviteter
                .filter(({ type }) => type === 'ANSATT')
                .map((aktivitet) => toAktivitetFormValue(aktivitet, data)),
            frilansArbeidstid: toAktivitet(
                aktiviteter.find(({ type }) => type === 'FRILANSER'),
                data,
            ),
            selvstendigArbeidstid: toAktivitet(
                aktiviteter.find(({ type }) => type === 'SELVSTENDIG'),
                data,
            ),
        },
        aktiviteter,
        søknadsdatoer,
    );

const toAktivitet = (
    aktivitet: ArbeidstidAktivitet | undefined,
    data?: ArbeidstidSøknadsdata,
): ArbeidstidAktivitetFormValue | undefined => (aktivitet ? toAktivitetFormValue(aktivitet, data) : undefined);

const toArbeidIPeriodeSøknadsdata = (
    values: ArbeidIPeriodeFormValues | undefined,
): ArbeidIPeriodeSøknadsdata | undefined => {
    if (values?.jobberIPerioden === JobberIPeriodeSvar.heltFravær) {
        return { type: ArbeidIPeriodeType.ARBEIDER_IKKE, arbeiderIPerioden: false };
    }
    if (values?.jobberIPerioden === JobberIPeriodeSvar.somVanlig) {
        return {
            type: ArbeidIPeriodeType.ARBEIDER_VANLIG,
            arbeiderIPerioden: true,
            arbeiderRedusert: false,
        };
    }
    if (values?.jobberIPerioden === JobberIPeriodeSvar.redusert && values.enkeltdager) {
        return {
            type: ArbeidIPeriodeType.ARBEIDER_ULIKE_UKER_TIMER,
            arbeiderIPerioden: true,
            arbeiderRedusert: true,
            enkeltdager: Object.fromEntries(
                Object.entries(values.enkeltdager).map(([dato, duration]) => [dato, durationToISODuration(duration)]),
            ),
        };
    }
};

export const toArbeidstidSøknadsdata = (
    rawValues: ArbeidstidFormValues,
    aktiviteter: ArbeidstidAktivitet[],
    søknadsdatoer: string[],
): ArbeidstidSøknadsdata | undefined => {
    const values = cleanupArbeidstidFormValues(rawValues, aktiviteter, søknadsdatoer);
    const data: ArbeidstidSøknadsdata = {};

    for (const aktivitet of aktiviteter) {
        const arbeidIPeriode = toArbeidIPeriodeSøknadsdata(getAktivitetFormValue(values, aktivitet)?.arbeidIPeriode);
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
