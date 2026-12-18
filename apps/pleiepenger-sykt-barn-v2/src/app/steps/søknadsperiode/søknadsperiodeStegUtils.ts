import { SøknadsperiodeSøknadsdata } from '@app/types/SøknadsperiodeSoknadsdata';
import { YesOrNo } from '@sif/rhf';
import { isISODate } from '@sif/utils';

import { SøknadsperiodeFormValues } from './types';

export const cleanupSøknadsperiodeFormValues = (values: SøknadsperiodeFormValues): SøknadsperiodeFormValues => ({
    ...values,
    utenlandsoppholdIPerioden:
        values.skalOppholdeSegIUtlandetIPerioden === YesOrNo.YES ? values.utenlandsoppholdIPerioden : [],
    ferieuttakIPerioden: values.skalTaUtFerieIPerioden === YesOrNo.YES ? values.ferieuttakIPerioden : [],
});

export const toSøknadsperiodeFormValues = (data?: SøknadsperiodeSøknadsdata): SøknadsperiodeFormValues => {
    if (!data) {
        return {};
    }
    return {
        periodeFra: data.fraOgMed,
        periodeTil: data.tilOgMed,
        skalOppholdeSegIUtlandetIPerioden: data.utenlandsoppholdIPerioden.skalOppholdeSegIUtlandetIPerioden
            ? YesOrNo.YES
            : YesOrNo.NO,
        utenlandsoppholdIPerioden: data.utenlandsoppholdIPerioden.opphold,
        skalTaUtFerieIPerioden: data.ferieuttakIPerioden.skalTaUtFerieIPerioden ? YesOrNo.YES : YesOrNo.NO,
        ferieuttakIPerioden: data.ferieuttakIPerioden.ferieuttak,
    };
};

export const toSøknadsperiodeSøknadsdata = (
    values: SøknadsperiodeFormValues,
): SøknadsperiodeSøknadsdata | undefined => {
    const fraOgMed = values.periodeFra;
    const tilOgMed = values.periodeTil;
    if (
        !isISODate(fraOgMed) ||
        !isISODate(tilOgMed) ||
        ![YesOrNo.YES, YesOrNo.NO].includes(values.skalOppholdeSegIUtlandetIPerioden as YesOrNo) ||
        ![YesOrNo.YES, YesOrNo.NO].includes(values.skalTaUtFerieIPerioden as YesOrNo)
    ) {
        return undefined;
    }

    const skalOppholdeSegIUtlandetIPerioden = values.skalOppholdeSegIUtlandetIPerioden === YesOrNo.YES;
    const skalTaUtFerieIPerioden = values.skalTaUtFerieIPerioden === YesOrNo.YES;
    return {
        fraOgMed,
        tilOgMed,
        utenlandsoppholdIPerioden: {
            skalOppholdeSegIUtlandetIPerioden,
            opphold: skalOppholdeSegIUtlandetIPerioden ? (values.utenlandsoppholdIPerioden ?? []) : [],
        },
        ferieuttakIPerioden: {
            skalTaUtFerieIPerioden,
            ferieuttak: skalTaUtFerieIPerioden ? (values.ferieuttakIPerioden ?? []) : [],
        },
    };
};
