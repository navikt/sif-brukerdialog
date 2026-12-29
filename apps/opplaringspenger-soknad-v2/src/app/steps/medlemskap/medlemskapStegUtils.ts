import type { MedlemskapSøknadsdata } from '@app/types/Soknadsdata';
import { cleanupMedlemskapFormValues, type MedlemskapFormValues } from '@sif/soknad-forms';
import { getYesOrNoFromBoolean, YesOrNo, yesOrNoIsAnswered } from '@sif/utils';

export const toMedlemskapFormValues = (data: MedlemskapSøknadsdata | undefined): MedlemskapFormValues => {
    if (!data) {
        return {};
    }
    return {
        harBoddUtenforNorgeSiste12Mnd: getYesOrNoFromBoolean(data.harBoddIUtlandetSiste12Mnd),
        utenlandsoppholdSiste12Mnd: data.utenlandsoppholdSiste12Mnd,
        skalBoUtenforNorgeNeste12Mnd: getYesOrNoFromBoolean(data.skalBoIUtlandetNeste12Mnd),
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

    if (!yesOrNoIsAnswered(harBoddUtenforNorgeSiste12Mnd) || !yesOrNoIsAnswered(skalBoUtenforNorgeNeste12Mnd)) {
        return undefined;
    }
    return {
        harBoddIUtlandetSiste12Mnd: harBoddUtenforNorgeSiste12Mnd === YesOrNo.YES,
        utenlandsoppholdSiste12Mnd,
        skalBoIUtlandetNeste12Mnd: skalBoUtenforNorgeNeste12Mnd === YesOrNo.YES,
        utenlandsoppholdNeste12Mnd,
    };
};
