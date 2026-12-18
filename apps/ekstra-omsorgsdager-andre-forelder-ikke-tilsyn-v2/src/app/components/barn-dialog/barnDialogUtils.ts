import type { AnnetBarn } from '@app/types/Soknadsdata';
import { getStringValidator } from '@sif/validation';

import type { BarnFormValues } from './types';

export const barnNavnValidator = getStringValidator({ required: true, minLength: 2, maxLength: 50 });

export const toBarnFormValues = (barn?: Partial<AnnetBarn>): BarnFormValues => ({
    fnr: barn?.fnr,
    navn: barn?.navn,
});

export const toAnnetBarn = (values: BarnFormValues, id?: string): AnnetBarn => {
    if (!values.fnr || !values.navn) {
        throw new Error('BarnDialogForm: Formverdiene er ikke et gyldig barn ved innsending.');
    }
    return {
        id: id ?? crypto.randomUUID(),
        fnr: values.fnr,
        navn: values.navn,
    };
};
