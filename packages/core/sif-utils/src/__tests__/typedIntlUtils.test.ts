import { createIntl } from 'react-intl';
import { describe, expect, it } from 'vitest';

import { typedIntlHelper } from '../typedIntlUtils';

describe('typedIntlHelper.locale', () => {
    it.each([
        ['nn', 'nn'],
        ['no-NN', 'nn'],
        ['nb', 'nb'],
    ])('gir %s som %s', (intlLocale, expected) => {
        expect(typedIntlHelper(createIntl({ locale: intlLocale, messages: {} })).locale).toBe(expected);
    });
});
