import { YesOrNo } from '@sif/rhf';
import {
    getDate1YearFromNow,
    getDate3YearsAgo,
    getDatesInDateRange,
    getMonthDateRange,
    isDateWeekDay,
    isISODateString,
    type ISODate,
} from '@sif/utils';

import type { Kursdag, KursFormValues, Kursperiode, KursSøknadsdata } from './types';

const toDate = (value: string): ISODate | undefined => (isISODateString(value) ? value : undefined);

const isWeekday = (value: string): boolean => {
    const date = toDate(value);
    return !!date && isDateWeekDay(date);
};

export const getKursDatoLimits = (barnetsFødselsdato?: string): { minDate: ISODate; maxDate: ISODate } => {
    const from = `${getDate3YearsAgo().slice(0, 7)}-01`;
    const maxDate = getMonthDateRange(getDate1YearFromNow()).to;
    const minDate =
        barnetsFødselsdato && isISODateString(barnetsFødselsdato) && barnetsFødselsdato > from
            ? barnetsFødselsdato
            : (from as ISODate);
    return {
        minDate,
        maxDate,
    };
};

export const getDatesInRange = (from: string, to: string): string[] => {
    if (!isISODateString(from) || !isISODateString(to) || from > to) {
        return [];
    }
    return getDatesInDateRange({ from, to });
};

export const getDatesInKursperioder = (perioder: Array<Pick<Kursperiode, 'fraOgMed' | 'tilOgMed'>>): string[] =>
    [...new Set(perioder.flatMap(({ fraOgMed, tilOgMed }) => getDatesInRange(fraOgMed, tilOgMed)))].sort();

const rangesOverlap = (ranges: Array<{ fraOgMed: string; tilOgMed: string }>): boolean => {
    const sorted = [...ranges].sort((a, b) => a.fraOgMed.localeCompare(b.fraOgMed));
    return sorted.some((range, index) => index > 0 && range.fraOgMed <= sorted[index - 1].tilOgMed);
};

export const validateKursdager = (dager: Array<Partial<Kursdag>>, limits = getKursDatoLimits()): string | undefined => {
    if (dager.length === 0 || dager.some(({ dato }) => !dato)) {
        return 'listIsEmpty';
    }
    const datoer = dager.map(({ dato }) => dato as string);
    if (datoer.some((dato) => !toDate(dato) || dato < limits.minDate || dato > limits.maxDate || !isWeekday(dato))) {
        return 'invalidDate';
    }
    return new Set(datoer).size === datoer.length ? undefined : 'duplicateDate';
};

export const validateKursperioder = (
    perioder: Array<Partial<Kursperiode>>,
    limits = getKursDatoLimits(),
): string | undefined => {
    if (perioder.length === 0 || perioder.some(({ fraOgMed, tilOgMed }) => !fraOgMed || !tilOgMed)) {
        return 'listIsEmpty';
    }
    const ranges = perioder.map(({ fraOgMed, tilOgMed }) => ({
        fraOgMed: fraOgMed as string,
        tilOgMed: tilOgMed as string,
    }));
    if (
        ranges.some(
            ({ fraOgMed, tilOgMed }) =>
                !toDate(fraOgMed) ||
                !toDate(tilOgMed) ||
                fraOgMed < limits.minDate ||
                fraOgMed > limits.maxDate ||
                tilOgMed < fraOgMed ||
                tilOgMed > limits.maxDate,
        )
    ) {
        return 'invalidDate';
    }
    if (ranges.some(({ fraOgMed, tilOgMed }) => !getDatesInRange(fraOgMed, tilOgMed).some(isWeekday))) {
        return 'weekendOnly';
    }
    return rangesOverlap(ranges) ? 'overlap' : undefined;
};

const kursRanges = (perioder: Array<Pick<Kursperiode, 'fraOgMed' | 'tilOgMed'>>) =>
    perioder.map(({ fraOgMed, tilOgMed }) => ({ from: fraOgMed, to: tilOgMed }));

export const isDateInRanges = (dato: string, ranges: Array<{ from: string; to: string }>): boolean =>
    ranges.some(({ from, to }) => dato >= from && dato <= to);

export const validateDatesWithinKursperioder = (
    dates: string[],
    perioder: Array<Pick<Kursperiode, 'fraOgMed' | 'tilOgMed'>>,
): string | undefined => {
    const ranges = kursRanges(perioder);
    return dates.some((dato) => !isDateInRanges(dato, ranges)) ? 'outsideKursperioder' : undefined;
};

export const validateEnkeltdatoer = (
    dates: Array<{ dato: string }>,
    perioder: Array<Pick<Kursperiode, 'fraOgMed' | 'tilOgMed'>>,
): string | undefined => {
    if (dates.length === 0) {
        return 'listIsEmpty';
    }
    if (dates.some(({ dato }) => !isWeekday(dato))) {
        return 'weekend';
    }
    return validateDatesWithinKursperioder(
        dates.map(({ dato }) => dato),
        perioder,
    )
        ? 'outsideKursperioder'
        : undefined;
};

export const validateDateRangesWithinKursperioder = (
    ranges: Array<{ fraOgMed: string; tilOgMed: string }>,
    perioder: Array<Pick<Kursperiode, 'fraOgMed' | 'tilOgMed'>>,
): string | undefined => {
    if (ranges.length === 0) {
        return 'listIsEmpty';
    }
    if (ranges.some(({ fraOgMed, tilOgMed }) => !toDate(fraOgMed) || !toDate(tilOgMed) || fraOgMed > tilOgMed)) {
        return 'invalidDate';
    }
    const outside = validateDatesWithinKursperioder(
        ranges.flatMap(({ fraOgMed, tilOgMed }) => getDatesInRange(fraOgMed, tilOgMed)),
        perioder,
    );
    if (outside) {
        return outside;
    }
    return rangesOverlap(ranges) ? 'overlap' : undefined;
};

export const toKursFormValues = (data?: KursSøknadsdata): KursFormValues => {
    if (!data) {
        return structuredClone(initialKursValues);
    }
    const periodeModus = data.enkeltdagEllerPeriode === 'PERIODE';
    const ferie = periodeModus ? data.ferieuttakIPerioden : undefined;
    const utenlandsopphold = periodeModus ? data.utenlandsoppholdIPerioden : undefined;
    const reise = periodeModus ? data.reisedager : undefined;
    return {
        kursholder: data.kursholder,
        modus: data.enkeltdagEllerPeriode,
        kursperioder: periodeModus ? data.kursperioder.map((periode) => ({ ...periode })) : [{}],
        kursdager: periodeModus ? [{}] : data.kursdager.map((dag) => ({ ...dag })),
        reiserUtenforKursdager: reise?.reiserUtenforKursdager ? YesOrNo.YES : reise ? YesOrNo.NO : YesOrNo.UNANSWERED,
        reisedager: reise?.reiserUtenforKursdager ? reise.reisedager.map((dag) => ({ ...dag })) : [],
        reisedagerBeskrivelse: reise?.reiserUtenforKursdager ? reise.reisedagerBeskrivelse : '',
        skalTaUtFerieIPerioden: ferie ? (ferie.skalTaUtFerieIPerioden ? YesOrNo.YES : YesOrNo.NO) : YesOrNo.UNANSWERED,
        ferieuttak: ferie?.skalTaUtFerieIPerioden ? ferie.ferieuttak.map((uttak) => ({ ...uttak })) : [],
        skalOppholdeSegIUtlandetIPerioden: utenlandsopphold
            ? utenlandsopphold.skalOppholdeSegIUtlandetIPerioden
                ? YesOrNo.YES
                : YesOrNo.NO
            : YesOrNo.UNANSWERED,
        utenlandsoppholdIPerioden: utenlandsopphold?.skalOppholdeSegIUtlandetIPerioden
            ? utenlandsopphold.utenlandsopphold.map((opphold) => ({ ...opphold }))
            : [],
    };
};

const initialKursValues: KursFormValues = {
    kursholder: '',
    modus: undefined,
    kursperioder: [{}],
    kursdager: [{}],
    reiserUtenforKursdager: YesOrNo.UNANSWERED,
    reisedager: [],
    reisedagerBeskrivelse: '',
    skalTaUtFerieIPerioden: YesOrNo.UNANSWERED,
    ferieuttak: [],
    skalOppholdeSegIUtlandetIPerioden: YesOrNo.UNANSWERED,
    utenlandsoppholdIPerioden: [],
};

export const cleanupKursFormValues = (values: KursFormValues): KursFormValues => {
    if (values.modus === 'ENKELTDAG') {
        return {
            ...values,
            kursperioder: [{}],
            reiserUtenforKursdager: YesOrNo.UNANSWERED,
            reisedager: [],
            reisedagerBeskrivelse: '',
            skalTaUtFerieIPerioden: YesOrNo.UNANSWERED,
            ferieuttak: [],
            skalOppholdeSegIUtlandetIPerioden: YesOrNo.UNANSWERED,
            utenlandsoppholdIPerioden: [],
        };
    }
    if (values.modus === 'PERIODE') {
        return { ...values, kursdager: [{}] };
    }
    return values;
};

const toId = (id?: string): string => id || crypto.randomUUID();

export const toKursSøknadsdata = (values: KursFormValues): KursSøknadsdata | undefined => {
    const cleaned = cleanupKursFormValues(values);
    const kursholder = cleaned.kursholder;
    if (kursholder.trim().length < 2 || kursholder.length > 100 || !cleaned.modus) {
        return undefined;
    }

    if (cleaned.modus === 'ENKELTDAG') {
        const kursdager = cleaned.kursdager
            .filter((dag): dag is Partial<Kursdag> & { dato: string } => Boolean(dag.dato))
            .map((dag) => ({ id: toId(dag.id), dato: dag.dato }))
            .sort((a, b) => a.dato.localeCompare(b.dato));
        if (validateKursdager(kursdager)) {
            return undefined;
        }
        const søknadsdatoer = kursdager.map(({ dato }) => dato);
        return {
            enkeltdagEllerPeriode: 'ENKELTDAG',
            kursholder,
            søknadsperiode: { fraOgMed: søknadsdatoer[0], tilOgMed: søknadsdatoer.at(-1)! },
            søknadsdatoer,
            kursperioder: [],
            kursdager,
            reisedager: { reiserUtenforKursdager: false },
        };
    }

    const kursperioder = cleaned.kursperioder
        .filter((periode): periode is Partial<Kursperiode> & { fraOgMed: string; tilOgMed: string } =>
            Boolean(periode.fraOgMed && periode.tilOgMed),
        )
        .map((periode) => ({
            id: toId(periode.id),
            fraOgMed: periode.fraOgMed,
            tilOgMed: periode.tilOgMed,
        }))
        .sort((a, b) => a.fraOgMed.localeCompare(b.fraOgMed));
    if (validateKursperioder(kursperioder)) {
        return undefined;
    }

    let reisedager: KursSøknadsdata['reisedager'] = { reiserUtenforKursdager: false };
    if (cleaned.reiserUtenforKursdager === YesOrNo.YES) {
        const validText = /^[\p{L}\p{N}\p{P}\p{Zs}\n\r$=]+$/u.test(cleaned.reisedagerBeskrivelse);
        if (
            cleaned.reisedagerBeskrivelse.trim().length < 5 ||
            cleaned.reisedagerBeskrivelse.length > 250 ||
            !validText ||
            cleaned.reisedagerBeskrivelse.includes('@') ||
            validateEnkeltdatoer(cleaned.reisedager, kursperioder)
        ) {
            return undefined;
        }
        reisedager = {
            reiserUtenforKursdager: true,
            reisedager: cleaned.reisedager.map((dag) => ({ ...dag })),
            reisedagerBeskrivelse: cleaned.reisedagerBeskrivelse,
        };
    }

    const ferieuttakIPerioden =
        cleaned.skalTaUtFerieIPerioden === YesOrNo.YES
            ? cleaned.ferieuttak.length > 0 && !validateDateRangesWithinKursperioder(cleaned.ferieuttak, kursperioder)
                ? {
                      type: 'skalTaUtFerie' as const,
                      skalTaUtFerieIPerioden: true as const,
                      ferieuttak: cleaned.ferieuttak.map((uttak) => ({ ...uttak })),
                  }
                : undefined
            : cleaned.skalTaUtFerieIPerioden === YesOrNo.NO
              ? { type: 'skalIkkeTaUtFerie' as const, skalTaUtFerieIPerioden: false as const }
              : undefined;
    if (cleaned.skalTaUtFerieIPerioden === YesOrNo.YES && !ferieuttakIPerioden) {
        return undefined;
    }

    const utenlandsoppholdIPerioden =
        cleaned.skalOppholdeSegIUtlandetIPerioden === YesOrNo.YES
            ? cleaned.utenlandsoppholdIPerioden.length > 0 &&
              !validateDateRangesWithinKursperioder(cleaned.utenlandsoppholdIPerioden, kursperioder)
                ? {
                      type: 'harUtenlandsopphold' as const,
                      skalOppholdeSegIUtlandetIPerioden: true as const,
                      utenlandsopphold: cleaned.utenlandsoppholdIPerioden.map((opphold) => ({ ...opphold })),
                  }
                : undefined
            : cleaned.skalOppholdeSegIUtlandetIPerioden === YesOrNo.NO
              ? { type: 'harIkkeUtenlandsopphold' as const, skalOppholdeSegIUtlandetIPerioden: false as const }
              : undefined;
    if (cleaned.skalOppholdeSegIUtlandetIPerioden === YesOrNo.YES && !utenlandsoppholdIPerioden) {
        return undefined;
    }

    return {
        enkeltdagEllerPeriode: 'PERIODE',
        kursholder,
        søknadsperiode: {
            fraOgMed: kursperioder[0].fraOgMed,
            tilOgMed: kursperioder.at(-1)!.tilOgMed,
        },
        søknadsdatoer: getDatesInKursperioder(kursperioder),
        kursperioder,
        kursdager: [],
        reisedager,
        ...(ferieuttakIPerioden ? { ferieuttakIPerioden } : {}),
        ...(utenlandsoppholdIPerioden ? { utenlandsoppholdIPerioden } : {}),
    };
};
