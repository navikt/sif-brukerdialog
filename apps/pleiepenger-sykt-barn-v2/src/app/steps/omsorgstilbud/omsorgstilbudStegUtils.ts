import {
    OmsorgstilbudFremtidSvar as OmsorgstilbudFremtidSøknadsdataSvar,
    OmsorgstilbudSøknadsdata,
    OmsorgstilbudSvar,
} from '@app/types/OmsorgstilbudSoknadsdata';
import { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadsperiodeSøknadsdata } from '@app/types/SøknadsperiodeSoknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { YesOrNo } from '@sif/rhf';
import {
    DateDurationMap,
    DateRange,
    dateToISODate,
    durationToDecimalDuration,
    getDurationsInDateRange,
    getNumberOfDaysInDateRange,
    getValidDurations,
    ISODate,
    summarizeDateDurationMap,
    yesOrNoToBoolean,
} from '@sif/utils';
import dayjs from 'dayjs';

import { OmsorgstilbudFormValues, OmsorgstilbudFremtidSvar } from './types';

export const MIN_ANTALL_DAGER_FOR_FAST_PLAN = 7;

export type OmsorgstilbudPeriodeType = 'fortid' | 'fremtid' | 'fortidOgFremtid';

export const getOmsorgstilbudPeriodeType = (
    { fraOgMed, tilOgMed }: Pick<SøknadsperiodeSøknadsdata, 'fraOgMed' | 'tilOgMed'>,
    dagensDato: ISODate,
): OmsorgstilbudPeriodeType => {
    if (fraOgMed >= dagensDato) {
        return 'fremtid';
    }
    if (tilOgMed < dagensDato) {
        return 'fortid';
    }
    return 'fortidOgFremtid';
};

export const harLangNokPeriodeForFastPlan = ({ fraOgMed, tilOgMed }: SøknadsperiodeSøknadsdata): boolean =>
    getNumberOfDaysInDateRange({ from: fraOgMed, to: tilOgMed }) >= MIN_ANTALL_DAGER_FOR_FAST_PLAN;

export const harOmsorgstilbud = ({
    erIOmsorgstilbudFortid,
    erIOmsorgstilbudFremtid,
}: OmsorgstilbudFormValues): boolean =>
    erIOmsorgstilbudFortid === YesOrNo.YES || erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.YES;

export const getOmsorgstilbudPeriode = (
    søknadsperiode: SøknadsperiodeSøknadsdata,
    values: OmsorgstilbudFormValues,
    dagensDato: ISODate,
): DateRange => {
    const periode = { from: søknadsperiode.fraOgMed, to: søknadsperiode.tilOgMed };
    if (getOmsorgstilbudPeriodeType(søknadsperiode, dagensDato) !== 'fortidOgFremtid') {
        return periode;
    }
    const kunFortid =
        values.erIOmsorgstilbudFortid === YesOrNo.YES &&
        (values.erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.NO ||
            values.erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.DO_NOT_KNOW);
    const kunFremtid =
        values.erIOmsorgstilbudFortid === YesOrNo.NO && values.erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.YES;
    if (kunFortid) {
        return { from: periode.from, to: dateToISODate(dayjs(dagensDato).subtract(1, 'day')) };
    }
    if (kunFremtid) {
        return { from: dagensDato, to: periode.to };
    }
    return periode;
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
    søknadsperiode: SøknadsperiodeSøknadsdata,
    dagensDato: ISODate,
): OmsorgstilbudFormValues => {
    const periodeType = getOmsorgstilbudPeriodeType(søknadsperiode, dagensDato);
    const svar: OmsorgstilbudFormValues = {
        erIOmsorgstilbudFortid: periodeType === 'fremtid' ? undefined : values.erIOmsorgstilbudFortid,
        erIOmsorgstilbudFremtid: periodeType === 'fortid' ? undefined : values.erIOmsorgstilbudFremtid,
    };
    if (!harOmsorgstilbud(svar)) {
        return svar;
    }
    const erLiktHverUke = harLangNokPeriodeForFastPlan(søknadsperiode) ? values.erLiktHverUke : undefined;
    if (erLiktHverUke === YesOrNo.YES) {
        return { ...svar, erLiktHverUke, fasteDager: values.fasteDager };
    }
    return {
        ...svar,
        erLiktHverUke,
        enkeltdager: values.enkeltdager
            ? getDurationsInDateRange(values.enkeltdager, getOmsorgstilbudPeriode(søknadsperiode, svar, dagensDato))
            : undefined,
    };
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

const fortidSvarTilSøknadsdata: Record<YesOrNo, OmsorgstilbudSvar | undefined> = {
    [YesOrNo.YES]: 'JA',
    [YesOrNo.NO]: 'NEI',
    [YesOrNo.UNANSWERED]: undefined,
};

const fremtidSvarTilSøknadsdata: Record<OmsorgstilbudFremtidSvar, OmsorgstilbudFremtidSøknadsdataSvar> = {
    [OmsorgstilbudFremtidSvar.YES]: 'JA',
    [OmsorgstilbudFremtidSvar.NO]: 'NEI',
    [OmsorgstilbudFremtidSvar.DO_NOT_KNOW]: 'USIKKER',
};

const fortidSvarTilFormValues: Record<OmsorgstilbudSvar, YesOrNo> = { JA: YesOrNo.YES, NEI: YesOrNo.NO };

const fremtidSvarTilFormValues: Record<OmsorgstilbudFremtidSøknadsdataSvar, OmsorgstilbudFremtidSvar> = {
    JA: OmsorgstilbudFremtidSvar.YES,
    NEI: OmsorgstilbudFremtidSvar.NO,
    USIKKER: OmsorgstilbudFremtidSvar.DO_NOT_KNOW,
};

export const toOmsorgstilbudFormValues = (data: OmsorgstilbudSøknadsdata | undefined): OmsorgstilbudFormValues => {
    if (!data) {
        return {};
    }
    return {
        erIOmsorgstilbudFortid: data.svarFortid && fortidSvarTilFormValues[data.svarFortid],
        erIOmsorgstilbudFremtid: data.svarFremtid && fremtidSvarTilFormValues[data.svarFremtid],
        erLiktHverUke: data.erLiktHverUke === undefined ? undefined : data.erLiktHverUke ? YesOrNo.YES : YesOrNo.NO,
        fasteDager: data.fasteDager,
        enkeltdager: data.enkeltdager,
    };
};

export const toOmsorgstilbudSøknadsdata = (values: OmsorgstilbudFormValues): OmsorgstilbudSøknadsdata | undefined => {
    const svarFortid = values.erIOmsorgstilbudFortid && fortidSvarTilSøknadsdata[values.erIOmsorgstilbudFortid];
    const svarFremtid = values.erIOmsorgstilbudFremtid && fremtidSvarTilSøknadsdata[values.erIOmsorgstilbudFremtid];
    if (!svarFortid && !svarFremtid) {
        return undefined;
    }
    if (!harOmsorgstilbud(values)) {
        return { svarFortid, svarFremtid };
    }
    if (values.erLiktHverUke === YesOrNo.YES) {
        return { svarFortid, svarFremtid, erLiktHverUke: true, fasteDager: values.fasteDager };
    }
    return {
        svarFortid,
        svarFremtid,
        erLiktHverUke: yesOrNoToBoolean(values.erLiktHverUke),
        enkeltdager: values.enkeltdager,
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

export const skalViseNattevåkOgBeredskap = (søknadsdata: Søknadsdata): boolean => {
    const omsorgstilbud = søknadsdata[SøknadStepId.OMSORGSTILBUD];
    return omsorgstilbud?.svarFortid === 'JA' || omsorgstilbud?.svarFremtid === 'JA';
};
