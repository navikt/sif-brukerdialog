import { YesOrNo } from '@sif/rhf';
import {
    DateRange,
    dateRangesCollide,
    dateRangesExceedsRange,
    dateToISODate,
    getDagensDatoIOslo,
    ISODate,
} from '@sif/utils';
import dayjs from 'dayjs';

import { BostedUtland } from '../../dialogs/bosted-utland';
import { MedlemskapFormValues } from './types';

export enum MedlemskapValidationError {
    utenlandsopphold_ikke_registrert = 'utenlandsopphold_ikke_registrert',
    utenlandsopphold_overlapper = 'utenlandsopphold_overlapper',
    utenlandsopphold_utenfor_periode = 'utenlandsopphold_utenfor_periode',
}

export const getMedlemskapDateRanges = (dagensDato: ISODate = getDagensDatoIOslo()) => ({
    siste12Måneder: {
        from: dateToISODate(dayjs(dagensDato).subtract(1, 'year')),
        to: dateToISODate(dayjs(dagensDato).subtract(1, 'day')),
    },
    neste12Måneder: {
        from: dagensDato,
        to: dateToISODate(dayjs(dagensDato).add(1, 'year')),
    },
});

export const validateMedlemskapUtenlandsopphold = (
    utenlandsopphold: BostedUtland[] | undefined,
    tillattPeriode: DateRange,
): MedlemskapValidationError | undefined => {
    if (!utenlandsopphold?.length) {
        return MedlemskapValidationError.utenlandsopphold_ikke_registrert;
    }

    const perioder = utenlandsopphold.map(({ periode }) => periode);
    if (dateRangesCollide(perioder)) {
        return MedlemskapValidationError.utenlandsopphold_overlapper;
    }
    if (dateRangesExceedsRange(perioder, tillattPeriode)) {
        return MedlemskapValidationError.utenlandsopphold_utenfor_periode;
    }
    return undefined;
};

export const cleanupMedlemskapFormValues = (values: MedlemskapFormValues): MedlemskapFormValues => ({
    ...values,
    utenlandsoppholdSiste12Mnd:
        values.harBoddUtenforNorgeSiste12Mnd === YesOrNo.YES ? (values.utenlandsoppholdSiste12Mnd ?? []) : [],
    utenlandsoppholdNeste12Mnd:
        values.skalBoUtenforNorgeNeste12Mnd === YesOrNo.YES ? (values.utenlandsoppholdNeste12Mnd ?? []) : [],
});
