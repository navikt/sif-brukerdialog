import { FormatNumberOptions, IntlShape } from 'react-intl';

import { IntlDateFormat, intlDateFormats } from './intlDateFormats';
import { ISODate } from './types';

export type Locale = 'nb' | 'nn';

export const intlHelper = (
    intl: IntlShape,
    id: string,
    value?: Record<string, string | number | boolean | null | undefined | Date>,
): string => intl.formatMessage({ id }, value);

export function typedIntlHelper<Keys extends string>(intl: IntlShape) {
    return {
        intl,
        text: (id: Keys, values?: any): string => {
            return intl.formatMessage({ id }, values);
        },
        html: (id: Keys, values?: any): string => {
            return intl.formatMessage({ id }, values);
        },
        number: (value: number, options?: FormatNumberOptions) => intl.formatNumber(value, options),
        date: (date: ISODate, format: IntlDateFormat) => {
            return intl.formatDate(date, intlDateFormats[format]);
        },
        locale: getLocaleFromIntl(intl),
    };
}

const getLocaleFromIntl = (intl: IntlShape): Locale => {
    switch (intl.locale) {
        case 'nn':
        case 'no-NN':
            return 'nn';
        default:
            return 'nb';
    }
};
