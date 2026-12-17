import { sifValidate } from '@sif/rhf';
import { dateToISODate, typedIntlHelper } from '@sif/utils';
import { getISODateRangeValidator } from '@sif/validation';
import { createIntl } from 'react-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { sifSoknadFormsMessages } from '../../i18n';
import { getDateLimitErrorValues } from '../getDateLimitErrorValues';

describe('Feilmeldinger for datogrenser', () => {
    afterEach(() => vi.useRealTimers());

    it.each([
        ['nb', 'etter dagens dato'],
        ['nn', 'seinare enn dags dato'],
    ] as const)(
        'viser «%s» med riktig ordlyd for dagens dato og en konkret dato ellers',
        (locale, forventetMaksgrense) => {
            vi.useFakeTimers();
            vi.setSystemTime(new Date('2026-12-16T23:30:00Z'));

            const intl = createIntl({ locale, messages: sifSoknadFormsMessages[locale], timeZone: 'Europe/Oslo' });
            const min = dateToISODate('2026-12-01');
            const max = dateToISODate('2026-12-17');
            const { validateFromDate } = getISODateRangeValidator({ min, max });
            const validate = sifValidate(
                validateFromDate,
                'fom',
                intl,
                '@sifSoknadForms.ferieuttakForm',
                getDateLimitErrorValues(typedIntlHelper(intl), min, max),
            );

            expect(validate('2026-12-18')).toContain(forventetMaksgrense);
            expect(validate('2026-11-30')).toContain('før 01.12.2026');
            expect(validate('2026-12-17')).toBeUndefined();
        },
    );
});
