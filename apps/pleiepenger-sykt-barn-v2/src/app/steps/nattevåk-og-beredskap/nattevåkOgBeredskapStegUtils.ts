import type { NattevåkOgBeredskapSøknadsdata } from '@app/types/NattevåkOgBeredskapSoknadsdata';
import { YesOrNo } from '@sif/rhf';

import type { NattevåkOgBeredskapFormValues } from './types';

export const cleanupNattevåkOgBeredskapFormValues = (
    values: NattevåkOgBeredskapFormValues,
): NattevåkOgBeredskapFormValues => ({
    ...values,
    harNattevåk_ekstrainfo: values.harNattevåk === YesOrNo.YES ? values.harNattevåk_ekstrainfo : undefined,
    harBeredskap_ekstrainfo: values.harBeredskap === YesOrNo.YES ? values.harBeredskap_ekstrainfo : undefined,
});

export const toNattevåkOgBeredskapFormValues = (
    data: NattevåkOgBeredskapSøknadsdata | undefined,
): NattevåkOgBeredskapFormValues => {
    if (!data) {
        return {};
    }
    return {
        harNattevåk: data.nattevåk.harNattevåk ? YesOrNo.YES : YesOrNo.NO,
        harNattevåk_ekstrainfo: data.nattevåk.tilleggsinformasjon,
        harBeredskap: data.beredskap.beredskap ? YesOrNo.YES : YesOrNo.NO,
        harBeredskap_ekstrainfo: data.beredskap.tilleggsinformasjon,
    };
};

export const toNattevåkOgBeredskapSøknadsdata = (
    values: NattevåkOgBeredskapFormValues,
): NattevåkOgBeredskapSøknadsdata | undefined => {
    const cleaned = cleanupNattevåkOgBeredskapFormValues(values);
    const harSvartPåNattevåk = cleaned.harNattevåk === YesOrNo.YES || cleaned.harNattevåk === YesOrNo.NO;
    const harSvartPåBeredskap = cleaned.harBeredskap === YesOrNo.YES || cleaned.harBeredskap === YesOrNo.NO;
    if (!harSvartPåNattevåk || !harSvartPåBeredskap) {
        return undefined;
    }
    return {
        nattevåk: {
            harNattevåk: cleaned.harNattevåk === YesOrNo.YES,
            tilleggsinformasjon: cleaned.harNattevåk_ekstrainfo,
        },
        beredskap: {
            beredskap: cleaned.harBeredskap === YesOrNo.YES,
            tilleggsinformasjon: cleaned.harBeredskap_ekstrainfo,
        },
    };
};
