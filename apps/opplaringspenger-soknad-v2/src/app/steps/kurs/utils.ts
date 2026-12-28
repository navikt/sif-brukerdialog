import type { k9Sak } from '@sif/k9-sak-innsyn-api';
import { YesOrNo } from '@sif/rhf';
import {
    getDate1YearFromNow,
    getDate3YearsAgo,
    getDateRangesBetweenDateRangesWithinDateRange,
    getDatesInDateRange,
    getISOWeekdayFromISODate,
    getMonthDateRange,
    isDateWeekDay,
    isISODateString,
    type ISODate,
} from '@sif/utils';

import {
    initialKursFormValues,
    type Kursdag,
    type KursFormValues,
    type Kursperiode,
    type KursSøknadsdata,
} from './types';

export type KursperiodeFormValue = Pick<Kursperiode, 'fraOgMed' | 'tilOgMed'>;

export const isoDate = (value: string): ISODate => value as ISODate;

const toDate = (value: string): ISODate | undefined => (isISODateString(value) ? value : undefined);

const isWeekday = (value: string): boolean => {
    const date = toDate(value);
    return !!date && isDateWeekDay(date);
};

const isWeekend = (value: string): boolean => isISODateString(value) && getISOWeekdayFromISODate(value) > 5;

export const isWeekendOnlyPeriod = ({ fraOgMed, tilOgMed }: KursperiodeFormValue): boolean =>
    isWeekend(fraOgMed) && isWeekend(tilOgMed) && getDatesInRange(fraOgMed, tilOgMed).length <= 2;

/** Forventer perioder sortert på fraOgMed. */
export const rangesToDisabledGaps = (periods: KursperiodeFormValue[]) =>
    periods.length === 0
        ? []
        : getDateRangesBetweenDateRangesWithinDateRange(
              isoDate(periods[0].fraOgMed),
              isoDate(periods.at(-1)!.tilOgMed),
              periods.map(({ fraOgMed, tilOgMed }) => ({ from: isoDate(fraOgMed), to: isoDate(tilOgMed) })),
          );

export const focusInput = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.focus());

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

/** Feltene validerer hver dato. Her sjekkes bare overlapp mellom ferdig utfylte perioder. */
export const validateKursperioder = (perioder: Array<Partial<Kursperiode>>): 'overlap' | undefined => {
    const ranges = perioder.filter((periode): periode is KursperiodeFormValue =>
        Boolean(periode.fraOgMed && periode.tilOgMed && toDate(periode.fraOgMed) && toDate(periode.tilOgMed)),
    );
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
    if (new Set(dates.map(({ dato }) => dato)).size !== dates.length) {
        return 'duplicateDate';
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
        return structuredClone(initialKursFormValues);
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
            ? utenlandsopphold.utenlandsopphold.map((opphold) => ({ ...opphold, id: crypto.randomUUID() }))
            : [],
    };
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
        return {
            ...values,
            kursdager: [{}],
            reisedager: values.reiserUtenforKursdager === YesOrNo.YES ? values.reisedager : [],
            reisedagerBeskrivelse: values.reiserUtenforKursdager === YesOrNo.YES ? values.reisedagerBeskrivelse : '',
            ferieuttak: values.skalTaUtFerieIPerioden === YesOrNo.YES ? values.ferieuttak : [],
            utenlandsoppholdIPerioden:
                values.skalOppholdeSegIUtlandetIPerioden === YesOrNo.YES ? values.utenlandsoppholdIPerioden : [],
        };
    }
    return values;
};

export const fromKursDraft = (draft: Partial<KursFormValues>): KursFormValues => ({
    ...structuredClone(initialKursFormValues),
    ...draft,
    utenlandsoppholdIPerioden: (draft.utenlandsoppholdIPerioden ?? []).map((opphold) => ({
        ...opphold,
        id: opphold.id ?? crypto.randomUUID(),
    })),
});

const toId = (id?: string): string => id || crypto.randomUUID();

export const toKursSøknadsdata = (
    values: KursFormValues,
    institusjoner: Array<Pick<k9Sak.Opplæringsinstitusjon, 'navn' | 'uuid'>>,
): KursSøknadsdata | undefined => {
    if (!values.modus) {
        return undefined;
    }
    const kursholder = values.kursholder;
    const institusjonUuid = institusjoner.find(({ navn }) => navn === kursholder)?.uuid;

    if (values.modus === 'ENKELTDAG') {
        const kursdager = values.kursdager
            .filter((dag): dag is Partial<Kursdag> & { dato: string } => Boolean(dag.dato))
            .map((dag) => ({ id: toId(dag.id), dato: dag.dato }))
            .sort((a, b) => a.dato.localeCompare(b.dato));
        const søknadsdatoer = kursdager.map(({ dato }) => dato);
        return {
            enkeltdagEllerPeriode: 'ENKELTDAG',
            kursholder,
            institusjonUuid,
            søknadsperiode: { fraOgMed: søknadsdatoer[0], tilOgMed: søknadsdatoer.at(-1)! },
            søknadsdatoer,
            kursperioder: [],
            kursdager,
            reisedager: { reiserUtenforKursdager: false },
        };
    }

    const kursperioder = values.kursperioder
        .filter((periode): periode is Partial<Kursperiode> & { fraOgMed: string; tilOgMed: string } =>
            Boolean(periode.fraOgMed && periode.tilOgMed),
        )
        .map((periode) => ({
            id: toId(periode.id),
            fraOgMed: periode.fraOgMed,
            tilOgMed: periode.tilOgMed,
        }))
        .sort((a, b) => a.fraOgMed.localeCompare(b.fraOgMed));
    let reisedager: KursSøknadsdata['reisedager'] = { reiserUtenforKursdager: false };
    if (values.reiserUtenforKursdager === YesOrNo.YES) {
        reisedager = {
            reiserUtenforKursdager: true,
            reisedager: values.reisedager.map((dag) => ({ ...dag })),
            reisedagerBeskrivelse: values.reisedagerBeskrivelse,
        };
    }

    const ferieuttakIPerioden =
        values.skalTaUtFerieIPerioden === YesOrNo.YES
            ? {
                  type: 'skalTaUtFerie' as const,
                  skalTaUtFerieIPerioden: true as const,
                  ferieuttak: values.ferieuttak.map((uttak) => ({ ...uttak })),
              }
            : values.skalTaUtFerieIPerioden === YesOrNo.NO
              ? { type: 'skalIkkeTaUtFerie' as const, skalTaUtFerieIPerioden: false as const }
              : undefined;

    const utenlandsoppholdIPerioden =
        values.skalOppholdeSegIUtlandetIPerioden === YesOrNo.YES
            ? {
                  type: 'harUtenlandsopphold' as const,
                  skalOppholdeSegIUtlandetIPerioden: true as const,
                  utenlandsopphold: values.utenlandsoppholdIPerioden.map(
                      ({ fraOgMed, tilOgMed, landkode, landnavn }) => ({
                          fraOgMed,
                          tilOgMed,
                          landkode,
                          landnavn,
                      }),
                  ),
              }
            : values.skalOppholdeSegIUtlandetIPerioden === YesOrNo.NO
              ? { type: 'harIkkeUtenlandsopphold' as const, skalOppholdeSegIUtlandetIPerioden: false as const }
              : undefined;

    return {
        enkeltdagEllerPeriode: 'PERIODE',
        kursholder,
        institusjonUuid,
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
