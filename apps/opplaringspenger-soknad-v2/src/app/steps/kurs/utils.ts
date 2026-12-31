import type { k9Sak } from '@sif/k9-sak-innsyn-api';
import { YesOrNo } from '@sif/rhf';
import {
    getDate1YearFromNow,
    getDate3YearsAgo,
    getDateRangesBetweenDateRangesWithinDateRange,
    getDatesInDateRange,
    getISOWeekdayFromISODate,
    getMonthDateRange,
    getYesOrNoFromBoolean,
    isDateWeekDay,
    isISODateString,
    type ISODate,
} from '@sif/utils';

import { initialKursFormValues, type KursFormValues, type Kursperiode, type KursSøknadsdata } from './types';

export type KursperiodeFormValue = Pick<Kursperiode, 'fraOgMed' | 'tilOgMed'>;

/** Datofeltene kan inneholde uferdig tekst, så verdiene sjekkes før de brukes som datoer. */
type DatoInput = { fraOgMed: string; tilOgMed: string };

const isWeekend = (value: string): boolean => isISODateString(value) && getISOWeekdayFromISODate(value) > 5;

export const isWeekendOnlyPeriod = ({ fraOgMed, tilOgMed }: DatoInput): boolean =>
    isWeekend(fraOgMed) && isWeekend(tilOgMed) && getDatesInRange(fraOgMed, tilOgMed).length <= 2;

/** Forventer perioder sortert på fraOgMed. */
export const getMellomromMellomKursperioder = (periods: KursperiodeFormValue[]) =>
    periods.length === 0
        ? []
        : getDateRangesBetweenDateRangesWithinDateRange(
              periods[0].fraOgMed,
              periods.at(-1)!.tilOgMed,
              periods.map(({ fraOgMed, tilOgMed }) => ({ from: fraOgMed, to: tilOgMed })),
          );

export const focusInput = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.focus());

export const getKursDatoLimits = (barnetsFødselsdato?: ISODate): { minDate: ISODate; maxDate: ISODate } => {
    const from = `${getDate3YearsAgo().slice(0, 7)}-01` as ISODate;
    return {
        minDate: barnetsFødselsdato && barnetsFødselsdato > from ? barnetsFødselsdato : from,
        maxDate: getMonthDateRange(getDate1YearFromNow()).to,
    };
};

export const getDatesInRange = (from: string, to: string): ISODate[] =>
    isISODateString(from) && isISODateString(to) && from <= to ? getDatesInDateRange({ from, to }) : [];

export const getDatesInKursperioder = (perioder: KursperiodeFormValue[]): ISODate[] =>
    [...new Set(perioder.flatMap(({ fraOgMed, tilOgMed }) => getDatesInRange(fraOgMed, tilOgMed)))].sort();

const rangesOverlap = (ranges: DatoInput[]): boolean => {
    const sorted = [...ranges].sort((a, b) => a.fraOgMed.localeCompare(b.fraOgMed));
    return sorted.some((range, index) => index > 0 && range.fraOgMed <= sorted[index - 1].tilOgMed);
};

/** Feltene validerer hver dato. Her sjekkes bare overlapp mellom ferdig utfylte perioder. */
export const validateKursperioder = (perioder: Array<Partial<DatoInput>>): 'overlap' | undefined => {
    const ranges = perioder.filter(
        (periode): periode is DatoInput =>
            isISODateString(periode.fraOgMed ?? '') && isISODateString(periode.tilOgMed ?? ''),
    );
    return rangesOverlap(ranges) ? 'overlap' : undefined;
};

export const getDatoerUtenforKursperioder = (datoer: ISODate[], perioder: KursperiodeFormValue[]): ISODate[] =>
    datoer.filter((dato) => !perioder.some(({ fraOgMed, tilOgMed }) => dato >= fraOgMed && dato <= tilOgMed));

export const getDatoerIPerioder = (perioder: KursperiodeFormValue[]): ISODate[] =>
    perioder.flatMap(({ fraOgMed, tilOgMed }) => getDatesInRange(fraOgMed, tilOgMed));

export const validateEnkeltdatoer = (
    dates: Array<{ dato: ISODate }>,
    perioder: KursperiodeFormValue[],
): 'listIsEmpty' | 'weekend' | 'duplicateDate' | 'outsideKursperioder' | undefined => {
    const datoer = dates.map(({ dato }) => dato);
    if (datoer.length === 0) {
        return 'listIsEmpty';
    }
    if (!datoer.every(isDateWeekDay)) {
        return 'weekend';
    }
    if (new Set(datoer).size !== datoer.length) {
        return 'duplicateDate';
    }
    return getDatoerUtenforKursperioder(datoer, perioder).length > 0 ? 'outsideKursperioder' : undefined;
};

/** Periodene kommer fra dialoger som bare godtar gyldige perioder. */
export const validateDateRangesWithinKursperioder = (
    ranges: KursperiodeFormValue[],
    perioder: KursperiodeFormValue[],
): 'listIsEmpty' | 'outsideKursperioder' | 'overlap' | undefined => {
    if (ranges.length === 0) {
        return 'listIsEmpty';
    }
    if (getDatoerUtenforKursperioder(getDatoerIPerioder(ranges), perioder).length > 0) {
        return 'outsideKursperioder';
    }
    return rangesOverlap(ranges) ? 'overlap' : undefined;
};

export const toKursFormValues = (data?: KursSøknadsdata): KursFormValues => {
    if (!data) {
        return structuredClone(initialKursFormValues);
    }
    if (data.enkeltdagEllerPeriode === 'ENKELTDAG') {
        return {
            ...structuredClone(initialKursFormValues),
            kursholder: data.kursholder,
            enkeltdagEllerPeriode: data.enkeltdagEllerPeriode,
            kursdager: data.kursdager,
        };
    }
    const { reisedager: reise, ferieuttakIPerioden: ferie, utenlandsoppholdIPerioden: utenlandsopphold } = data;
    return {
        kursholder: data.kursholder,
        enkeltdagEllerPeriode: data.enkeltdagEllerPeriode,
        kursperioder: data.kursperioder,
        kursdager: [{}],
        reiserUtenforKursdager: getYesOrNoFromBoolean(reise.reiserUtenforKursdager),
        reisedager: reise.reiserUtenforKursdager ? reise.reisedager : [],
        reisedagerBeskrivelse: reise.reiserUtenforKursdager ? reise.reisedagerBeskrivelse : '',
        skalTaUtFerieIPerioden: getYesOrNoFromBoolean(ferie?.skalTaUtFerieIPerioden),
        ferieuttak: ferie?.skalTaUtFerieIPerioden ? ferie.ferieuttak : [],
        skalOppholdeSegIUtlandetIPerioden: getYesOrNoFromBoolean(utenlandsopphold?.skalOppholdeSegIUtlandetIPerioden),
        utenlandsoppholdIPerioden: utenlandsopphold?.skalOppholdeSegIUtlandetIPerioden
            ? utenlandsopphold.utenlandsopphold.map((opphold) => ({ ...opphold, id: crypto.randomUUID() }))
            : [],
    };
};

export const cleanupKursFormValues = (values: KursFormValues): KursFormValues => {
    if (values.enkeltdagEllerPeriode === 'ENKELTDAG') {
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
    if (values.enkeltdagEllerPeriode === 'PERIODE') {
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

/** Bruker kursutkastet som startverdier og fyller inn manglende standardverdier og ID-er for utenlandsopphold. */
export const fromKursDraft = (draft: Partial<KursFormValues>): KursFormValues => ({
    // Dypkopier standardverdiene så skjemaet ikke deler lister og objekter med malen.
    ...structuredClone(initialKursFormValues),
    ...draft,
    utenlandsoppholdIPerioden: (draft.utenlandsoppholdIPerioden ?? []).map((opphold) => ({
        ...opphold,
        id: opphold.id ?? crypto.randomUUID(),
    })),
});

export const toKursSøknadsdata = (
    values: KursFormValues,
    institusjoner: Array<Pick<k9Sak.Opplæringsinstitusjon, 'navn' | 'uuid'>>,
): KursSøknadsdata | undefined => {
    if (!values.enkeltdagEllerPeriode) {
        return undefined;
    }
    const kursholder = values.kursholder;
    const institusjonUuid = institusjoner.find(({ navn }) => navn === kursholder)?.uuid;

    if (values.enkeltdagEllerPeriode === 'ENKELTDAG') {
        const kursdager = values.kursdager
            .flatMap(({ id, dato }) => (dato ? [{ id: id || crypto.randomUUID(), dato }] : []))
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
        .flatMap(({ id, fraOgMed, tilOgMed }) =>
            fraOgMed && tilOgMed ? [{ id: id || crypto.randomUUID(), fraOgMed, tilOgMed }] : [],
        )
        .sort((a, b) => a.fraOgMed.localeCompare(b.fraOgMed));

    if (kursperioder.length === 0) {
        return undefined;
    }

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
        reisedager:
            values.reiserUtenforKursdager === YesOrNo.YES
                ? {
                      reiserUtenforKursdager: true,
                      reisedager: values.reisedager,
                      reisedagerBeskrivelse: values.reisedagerBeskrivelse,
                  }
                : { reiserUtenforKursdager: false },
        ferieuttakIPerioden:
            values.skalTaUtFerieIPerioden === YesOrNo.YES
                ? { skalTaUtFerieIPerioden: true, ferieuttak: values.ferieuttak }
                : values.skalTaUtFerieIPerioden === YesOrNo.NO
                  ? { skalTaUtFerieIPerioden: false }
                  : undefined,
        utenlandsoppholdIPerioden:
            values.skalOppholdeSegIUtlandetIPerioden === YesOrNo.YES
                ? {
                      skalOppholdeSegIUtlandetIPerioden: true,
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
                  ? { skalOppholdeSegIUtlandetIPerioden: false }
                  : undefined,
    };
};
