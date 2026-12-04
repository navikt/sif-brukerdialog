import { OmsorgstilbudSøknadsdata } from '@app/types/OmsorgstilbudSoknadsdata';
import { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { TidsromSøknadsdata } from '@app/types/TidsromSoknadsdata';
import { YesOrNo } from '@sif/rhf';
import {
    DateDurationMap,
    DateRange,
    durationToDecimalDuration,
    DurationWeekdays,
    getDatesInDateRange,
    getDurationsInDateRange,
    getValidDurations,
    ISODate,
    summarizeDateDurationMap,
    summarizeDurationInDurationWeekdays,
} from '@sif/utils';

import { OmsorgstilbudFormValues, OmsorgstilbudFremtidSvar } from './types';

export const MIN_ANTALL_DAGER_FOR_FAST_PLAN = 7;

export type OmsorgstilbudPeriodeType = 'fortid' | 'fremtid' | 'fortidOgFremtid';

export const getOmsorgstilbudPeriodeType = (
    { fraOgMed, tilOgMed }: TidsromSøknadsdata,
    dagensDato: string,
): OmsorgstilbudPeriodeType => {
    if (fraOgMed >= dagensDato) {
        return 'fremtid';
    }
    if (tilOgMed < dagensDato) {
        return 'fortid';
    }
    return 'fortidOgFremtid';
};

export const harLangNokPeriodeForFastPlan = ({ fraOgMed, tilOgMed }: TidsromSøknadsdata): boolean => {
    const antallDager = Math.round(
        (Date.parse(`${tilOgMed}T00:00:00Z`) - Date.parse(`${fraOgMed}T00:00:00Z`)) / (24 * 60 * 60 * 1000),
    );
    return antallDager + 1 >= MIN_ANTALL_DAGER_FOR_FAST_PLAN;
};

export const harOmsorgstilbud = ({
    erIOmsorgstilbudFortid,
    erIOmsorgstilbudFremtid,
}: OmsorgstilbudFormValues): boolean =>
    erIOmsorgstilbudFortid === YesOrNo.YES || erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.YES;

export const getOmsorgstilbudPeriode = (
    tidsrom: TidsromSøknadsdata,
    values: OmsorgstilbudFormValues,
    dagensDato: ISODate,
): DateRange => {
    const periode = { from: tidsrom.fraOgMed, to: tidsrom.tilOgMed };
    if (getOmsorgstilbudPeriodeType(tidsrom, dagensDato) !== 'fortidOgFremtid') {
        return periode;
    }
    const kunFortid =
        values.erIOmsorgstilbudFortid === YesOrNo.YES &&
        (values.erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.NO ||
            values.erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.DO_NOT_KNOW);
    const kunFremtid =
        values.erIOmsorgstilbudFortid === YesOrNo.NO && values.erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.YES;
    if (!kunFortid && !kunFremtid) {
        return periode;
    }
    const datoer = getDatesInDateRange(periode).filter((dato) => (kunFortid ? dato < dagensDato : dato >= dagensDato));
    return { from: datoer[0], to: datoer[datoer.length - 1] };
};

export const skalViseErLiktHverUke = (
    values: OmsorgstilbudFormValues,
    periodeType: OmsorgstilbudPeriodeType,
): boolean => {
    if (periodeType === 'fortid') {
        return values.erIOmsorgstilbudFortid === YesOrNo.YES;
    }
    if (periodeType === 'fremtid') {
        return values.erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.YES;
    }
    return (
        values.erIOmsorgstilbudFortid !== undefined &&
        values.erIOmsorgstilbudFremtid !== undefined &&
        harOmsorgstilbud(values)
    );
};

export const cleanupOmsorgstilbudFormValues = (
    values: OmsorgstilbudFormValues,
    periodeType: OmsorgstilbudPeriodeType,
    tidsrom?: TidsromSøknadsdata,
    dagensDato?: ISODate,
): OmsorgstilbudFormValues => {
    const cleanedValues = {
        ...values,
        erIOmsorgstilbudFortid: periodeType === 'fremtid' ? undefined : values.erIOmsorgstilbudFortid,
        erIOmsorgstilbudFremtid: periodeType === 'fortid' ? undefined : values.erIOmsorgstilbudFremtid,
    };

    if (!harOmsorgstilbud(cleanedValues) || (tidsrom && !harLangNokPeriodeForFastPlan(tidsrom))) {
        cleanedValues.erLiktHverUke = undefined;
    }
    if (!harOmsorgstilbud(cleanedValues) || cleanedValues.erLiktHverUke === YesOrNo.YES) {
        cleanedValues.enkeltdager = undefined;
    } else if (cleanedValues.enkeltdager && tidsrom && dagensDato) {
        cleanedValues.enkeltdager = getDurationsInDateRange(
            cleanedValues.enkeltdager,
            getOmsorgstilbudPeriode(tidsrom, cleanedValues, dagensDato),
        );
    }
    if (cleanedValues.erLiktHverUke !== YesOrNo.YES) {
        cleanedValues.fasteDager = undefined;
        cleanedValues.fasteDagerGruppe = undefined;
    }
    return cleanedValues;
};

export const getErLiktHverUkeTekstVariant = ({
    erIOmsorgstilbudFortid,
    erIOmsorgstilbudFremtid,
}: OmsorgstilbudFormValues): 'fortid' | 'fortidFremtidUsikker' | 'fremtid' | 'kunFremtid' | 'fortidOgFremtid' => {
    if (
        erIOmsorgstilbudFortid === YesOrNo.YES &&
        (erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.NO || erIOmsorgstilbudFremtid === undefined)
    ) {
        return 'fortid';
    }
    if (erIOmsorgstilbudFortid === YesOrNo.YES && erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.DO_NOT_KNOW) {
        return 'fortidFremtidUsikker';
    }
    if (erIOmsorgstilbudFortid === YesOrNo.NO && erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.YES) {
        return 'fremtid';
    }
    if (erIOmsorgstilbudFortid === undefined && erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.YES) {
        return 'kunFremtid';
    }
    return 'fortidOgFremtid';
};

export const toOmsorgstilbudFormValues = (data: OmsorgstilbudSøknadsdata | undefined): OmsorgstilbudFormValues => {
    if (!data) {
        return {};
    }
    return {
        erIOmsorgstilbudFortid:
            data.svarFortid === 'JA' ? YesOrNo.YES : data.svarFortid === 'NEI' ? YesOrNo.NO : undefined,
        erIOmsorgstilbudFremtid:
            data.svarFremtid === 'JA'
                ? OmsorgstilbudFremtidSvar.YES
                : data.svarFremtid === 'NEI'
                  ? OmsorgstilbudFremtidSvar.NO
                  : data.svarFremtid === 'USIKKER'
                    ? OmsorgstilbudFremtidSvar.DO_NOT_KNOW
                    : undefined,
        erLiktHverUke:
            data.erLiktHverUke === true ? YesOrNo.YES : data.erLiktHverUke === false ? YesOrNo.NO : undefined,
        fasteDager: data.fasteDager,
        enkeltdager: data.enkeltdager,
    };
};

export const toOmsorgstilbudSøknadsdata = (values: OmsorgstilbudFormValues): OmsorgstilbudSøknadsdata | undefined => {
    const svarFortid =
        values.erIOmsorgstilbudFortid === YesOrNo.YES
            ? 'JA'
            : values.erIOmsorgstilbudFortid === YesOrNo.NO
              ? 'NEI'
              : undefined;
    const svarFremtid =
        values.erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.YES
            ? 'JA'
            : values.erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.NO
              ? 'NEI'
              : values.erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.DO_NOT_KNOW
                ? 'USIKKER'
                : undefined;

    if (!svarFortid && !svarFremtid) {
        return undefined;
    }

    return {
        svarFortid,
        svarFremtid,
        erLiktHverUke: !harOmsorgstilbud(values)
            ? undefined
            : values.erLiktHverUke === YesOrNo.YES
              ? true
              : values.erLiktHverUke === YesOrNo.NO || values.enkeltdager !== undefined
                ? false
                : undefined,
        fasteDager: harOmsorgstilbud(values) && values.erLiktHverUke === YesOrNo.YES ? values.fasteDager : undefined,
        enkeltdager: harOmsorgstilbud(values) && values.erLiktHverUke !== YesOrNo.YES ? values.enkeltdager : undefined,
    };
};

export const validateOmsorgstilbudEnkeltdager = (
    enkeltdager: DateDurationMap,
    periode: DateRange,
): 'ingenTidRegistrert' | undefined =>
    durationToDecimalDuration(
        summarizeDateDurationMap(getValidDurations(getDurationsInDateRange(enkeltdager, periode))),
    ) > 0
        ? undefined
        : 'ingenTidRegistrert';

export const validateOmsorgstilbudFasteDager = (
    fasteDager: DurationWeekdays | undefined,
): 'ingenTidRegistrert' | 'forMangeTimerTotalt' | undefined => {
    const timer = durationToDecimalDuration(summarizeDurationInDurationWeekdays(fasteDager ?? {}));
    if (timer === 0) {
        return 'ingenTidRegistrert';
    }
    if (timer > 37.5) {
        return 'forMangeTimerTotalt';
    }
    return undefined;
};

export const skalViseNattevåkOgBeredskap = (søknadsdata: Søknadsdata): boolean => {
    const omsorgstilbud = søknadsdata[SøknadStepId.OMSORGSTILBUD];
    return omsorgstilbud?.svarFortid === 'JA' || omsorgstilbud?.svarFremtid === 'JA';
};
