import type { MedlemskapSøknadsdata, Utenlandsopphold } from '@app/types/Soknadsdata';
import { YesOrNo } from '@sif/rhf';
import { BostedUtland, cleanupMedlemskapFormValues, MedlemskapFormValues } from '@sif/soknad-forms';
import type { ISODate } from '@sif/utils';

const toBostedUtland = (opphold: Utenlandsopphold, index: number): BostedUtland => ({
    id: `${opphold.landkode}-${opphold.fraOgMed}-${opphold.tilOgMed}-${index}`,
    periode: {
        from: opphold.fraOgMed as ISODate,
        to: opphold.tilOgMed as ISODate,
    },
    landkode: opphold.landkode,
    landnavn: opphold.landnavn,
});

const toUtenlandsopphold = (opphold: BostedUtland): Utenlandsopphold => ({
    fraOgMed: opphold.periode.from,
    tilOgMed: opphold.periode.to,
    landkode: opphold.landkode,
    landnavn: opphold.landnavn,
});

export const toMedlemskapFormValues = (søknadsdata: MedlemskapSøknadsdata | undefined): MedlemskapFormValues => {
    if (!søknadsdata) {
        return {};
    }

    return {
        harBoddUtenforNorgeSiste12Mnd: søknadsdata.harBoddUtenforNorgeSiste12Mnd ? YesOrNo.YES : YesOrNo.NO,
        utenlandsoppholdSiste12Mnd:
            'utenlandsoppholdSiste12Mnd' in søknadsdata
                ? søknadsdata.utenlandsoppholdSiste12Mnd.map(toBostedUtland)
                : [],
        skalBoUtenforNorgeNeste12Mnd: søknadsdata.skalBoUtenforNorgeNeste12Mnd ? YesOrNo.YES : YesOrNo.NO,
        utenlandsoppholdNeste12Mnd:
            'utenlandsoppholdNeste12Mnd' in søknadsdata
                ? søknadsdata.utenlandsoppholdNeste12Mnd.map(toBostedUtland)
                : [],
    };
};

export const toMedlemskapSøknadsdata = (values: MedlemskapFormValues): MedlemskapSøknadsdata | undefined => {
    const cleanValues = cleanupMedlemskapFormValues(values);
    const harBodd = cleanValues.harBoddUtenforNorgeSiste12Mnd === YesOrNo.YES;
    const skalBo = cleanValues.skalBoUtenforNorgeNeste12Mnd === YesOrNo.YES;

    if (
        ![YesOrNo.YES, YesOrNo.NO].includes(cleanValues.harBoddUtenforNorgeSiste12Mnd as YesOrNo) ||
        ![YesOrNo.YES, YesOrNo.NO].includes(cleanValues.skalBoUtenforNorgeNeste12Mnd as YesOrNo)
    ) {
        return undefined;
    }

    if (harBodd && skalBo) {
        return {
            type: 'harBoddSkalBo',
            harBoddUtenforNorgeSiste12Mnd: true,
            utenlandsoppholdSiste12Mnd: (cleanValues.utenlandsoppholdSiste12Mnd ?? []).map(toUtenlandsopphold),
            skalBoUtenforNorgeNeste12Mnd: true,
            utenlandsoppholdNeste12Mnd: (cleanValues.utenlandsoppholdNeste12Mnd ?? []).map(toUtenlandsopphold),
        };
    }

    if (harBodd) {
        return {
            type: 'harBodd',
            harBoddUtenforNorgeSiste12Mnd: true,
            utenlandsoppholdSiste12Mnd: (cleanValues.utenlandsoppholdSiste12Mnd ?? []).map(toUtenlandsopphold),
            skalBoUtenforNorgeNeste12Mnd: false,
        };
    }

    if (skalBo) {
        return {
            type: 'skalBo',
            harBoddUtenforNorgeSiste12Mnd: false,
            skalBoUtenforNorgeNeste12Mnd: true,
            utenlandsoppholdNeste12Mnd: (cleanValues.utenlandsoppholdNeste12Mnd ?? []).map(toUtenlandsopphold),
        };
    }

    return {
        type: 'harIkkeBoddSkalIkkeBo',
        harBoddUtenforNorgeSiste12Mnd: false,
        skalBoUtenforNorgeNeste12Mnd: false,
    };
};
