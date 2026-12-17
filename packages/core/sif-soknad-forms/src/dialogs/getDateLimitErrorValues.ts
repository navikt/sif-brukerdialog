import { getDagensDatoIOslo, ISODate } from '@sif/utils';
import { ValidateDateError } from '@sif/validation';

import type { useSifSoknadFormsIntl } from '../i18n';

export const getDateLimitErrorValues =
    ({ date, text }: ReturnType<typeof useSifSoknadFormsIntl>, minDate: ISODate, maxDate: ISODate) =>
    (errorCode: string) => {
        const formatLimit = (limit: ISODate) =>
            limit === getDagensDatoIOslo() ? text('@sifSoknadForms.dateLimit.dagensDato') : date(limit, 'compact');

        if (errorCode === ValidateDateError.dateIsBeforeMin) return { dato: formatLimit(minDate) };
        if (errorCode === ValidateDateError.dateIsAfterMax) return { dato: formatLimit(maxDate) };
    };
