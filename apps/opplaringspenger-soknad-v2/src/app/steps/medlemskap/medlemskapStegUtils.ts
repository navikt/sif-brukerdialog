import type { MedlemskapSøknadsdata } from '@app/types/Soknadsdata';
import { YesOrNo } from '@sif/rhf';
import { cleanupMedlemskapFormValues, type MedlemskapFormValues } from '@sif/soknad-forms';

export const toMedlemskapFormValues = (data: MedlemskapSøknadsdata | undefined): MedlemskapFormValues => {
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

export const toMedlemskapSøknadsdata = (values: MedlemskapFormValues): MedlemskapSøknadsdata | undefined => {
    const {
        harBoddUtenforNorgeSiste12Mnd,
        skalBoUtenforNorgeNeste12Mnd,
        utenlandsoppholdSiste12Mnd = [],
        utenlandsoppholdNeste12Mnd = [],
    } = cleanupMedlemskapFormValues(values);

    if (
        (harBoddUtenforNorgeSiste12Mnd !== YesOrNo.YES && harBoddUtenforNorgeSiste12Mnd !== YesOrNo.NO) ||
        (skalBoUtenforNorgeNeste12Mnd !== YesOrNo.YES && skalBoUtenforNorgeNeste12Mnd !== YesOrNo.NO)
    ) {
        return undefined;
    }

    return {
        harBoddIUtlandetSiste12Mnd: harBoddUtenforNorgeSiste12Mnd === YesOrNo.YES,
        utenlandsoppholdSiste12Mnd,
        skalBoIUtlandetNeste12Mnd: skalBoUtenforNorgeNeste12Mnd === YesOrNo.YES,
        utenlandsoppholdNeste12Mnd,
    };
};
