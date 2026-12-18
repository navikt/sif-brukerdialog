import type { OmAnnenForelderSøknadsdata } from '@app/types/Soknadsdata';
import { getStringValidator } from '@sif/validation';

import type { OmAnnenForelderFormValues } from './types';

export const annenForelderNavnValidator = getStringValidator({
    required: true,
    minLength: 2,
    maxLength: 50,
});

export const toOmAnnenForelderFormValues = (
    søknadsdata: OmAnnenForelderSøknadsdata | undefined,
): Partial<OmAnnenForelderFormValues> => {
    if (!søknadsdata) {
        return { søknadId: crypto.randomUUID() };
    }
    return {
        søknadId: søknadsdata.søknadId,
        navn: søknadsdata.navn,
        fnr: søknadsdata.fnr,
    };
};

export const toOmAnnenForelderSøknadsdata = (
    values: OmAnnenForelderFormValues,
): OmAnnenForelderSøknadsdata | undefined => {
    if (!values.søknadId || !values.navn || !values.fnr) {
        return undefined;
    }
    return {
        søknadId: values.søknadId,
        navn: values.navn,
        fnr: values.fnr,
    };
};
