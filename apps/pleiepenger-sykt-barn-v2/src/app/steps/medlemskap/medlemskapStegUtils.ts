import type { MedlemskapSøknadsdata } from '@app/types/MedlemskapSoknadsdata';
import { YesOrNo } from '@sif/rhf';
import { cleanupMedlemskapFormValues, MedlemskapFormValues } from '@sif/soknad-forms';

export const toMedlemskapFormValues = (
    data: MedlemskapSøknadsdata | undefined,
): MedlemskapFormValues => {
    if (!data) {
        return {};
    }
    return {
        harBoddUtenforNorgeSiste12Mnd: data.harBoddIUtlandetSiste12Mnd ? YesOrNo.YES : YesOrNo.NO,
        utenlandsoppholdSiste12Mnd: data.utenlandsoppholdSiste12Mnd,
        skalBoUtenforNorgeNeste12Mnd: data.skalBoIUtlandetNeste12Mnd ? YesOrNo.YES : YesOrNo.NO,
        utenlandsoppholdNeste12Mnd: data.utenlandsoppholdNeste12Mnd,
    };
};

export const toMedlemskapSøknadsdata = (
    values: MedlemskapFormValues,
): MedlemskapSøknadsdata | undefined => {
    const cleanValues = cleanupMedlemskapFormValues(values);
    if (
        ![YesOrNo.YES, YesOrNo.NO].includes(cleanValues.harBoddUtenforNorgeSiste12Mnd as YesOrNo) ||
        ![YesOrNo.YES, YesOrNo.NO].includes(cleanValues.skalBoUtenforNorgeNeste12Mnd as YesOrNo)
    ) {
        return undefined;
    }

    return {
        harBoddIUtlandetSiste12Mnd: cleanValues.harBoddUtenforNorgeSiste12Mnd === YesOrNo.YES,
        utenlandsoppholdSiste12Mnd: cleanValues.utenlandsoppholdSiste12Mnd ?? [],
        skalBoIUtlandetNeste12Mnd: cleanValues.skalBoUtenforNorgeNeste12Mnd === YesOrNo.YES,
        utenlandsoppholdNeste12Mnd: cleanValues.utenlandsoppholdNeste12Mnd ?? [],
    };
};
