import { Locale } from '@sif/utils';
import cookies from 'js-cookie';

const LocaleSessionKey = 'selectedLocale';

const isSessionStorageUnavailable = (error: unknown): boolean =>
    error instanceof DOMException && error.name === 'SecurityError';

const getLocaleFromDecoratorCookie = (): Locale | undefined => {
    const value = cookies.get('decorator-language');
    if (value === 'nb' || value === 'nn') {
        return value;
    }
    return undefined;
};

const getLocaleFromSessionStorage = (): Locale => {
    try {
        const locale = sessionStorage.getItem(LocaleSessionKey);
        if (locale === 'nb' || locale === 'nn') {
            return locale;
        }
    } catch (error) {
        if (!isSessionStorageUnavailable(error)) {
            throw error;
        }
        // sessionStorage kan være blokkert av nettleser eller personverninnstillinger.
    }
    return getLocaleFromDecoratorCookie() || 'nb';
};

const setLocaleInSessionStorage = (locale: Locale): void => {
    try {
        sessionStorage.setItem(LocaleSessionKey, locale);
    } catch (error) {
        if (!isSessionStorageUnavailable(error)) {
            throw error;
        }
        // Språket gjelder fortsatt for den aktive sesjonen selv om lagring ikke er tilgjengelig.
    }
};

export const decoratorLocaleUtils = {
    getLocaleFromSessionStorage,
    setLocaleInSessionStorage,
};
