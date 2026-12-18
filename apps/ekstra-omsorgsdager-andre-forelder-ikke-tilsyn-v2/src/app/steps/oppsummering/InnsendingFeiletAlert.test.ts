import { applicationIntlMessages } from '@app/i18n';
import { ApiError, ApiErrorType } from '@sif/api';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { IntlProvider } from 'react-intl';
import { describe, expect, it } from 'vitest';

import { oppsummeringMessages_nb } from './i18n/nb';
import { InnsendingFeiletAlert } from './InnsendingFeiletAlert';

const renderAlert = (error: ApiError) =>
    renderToStaticMarkup(
        createElement(
            IntlProvider,
            { locale: 'nb', messages: applicationIntlMessages.nb },
            createElement(InnsendingFeiletAlert, { error }),
        ),
    );

describe('InnsendingFeiletAlert', () => {
    it.each([
        ['HTTP 500', ApiErrorType.NetworkError, { isAxiosError: true, response: { status: 500, data: {} } }],
        ['nettverksbrudd', ApiErrorType.NetworkError, { isAxiosError: true }],
        ['Zod-feil', ApiErrorType.ZodValidationError, new Error('test')],
        [
            'tom liste med ugyldige parametre',
            ApiErrorType.NetworkError,
            { isAxiosError: true, response: { status: 400, data: { invalidParameters: [] } } },
        ],
    ])('viser standardmeldingen ved %s', (_navn, type, originalError) => {
        const error: ApiError = { type, originalError, context: 'test', message: 'testfeil' };

        const html = renderAlert(error);

        expect(html).toContain(error.message);
        expect(html).not.toContain(oppsummeringMessages_nb['innsendingFeilet.tekst.generell.2']);
    });

    it.each([
        ['annenForelder.situasjonBeskrivelse', 'innsendingFeilet.tekst.situasjonBeskrivelse'],
        ['annetFelt', 'innsendingFeilet.tekst.generell.1'],
    ] as const)('viser valideringsveiledning for %s', (parameterName, forventetTekst) => {
        const error: ApiError = {
            type: ApiErrorType.NetworkError,
            context: 'test',
            message: 'testfeil',
            originalError: {
                isAxiosError: true,
                response: {
                    status: 400,
                    data: {
                        invalidParameters: [{ parameterName, parameterType: 'body', reason: 'test', invalidValue: '' }],
                    },
                },
            },
        };

        const html = renderAlert(error);

        expect(html).toContain(oppsummeringMessages_nb[forventetTekst]);
        expect(html).toContain(oppsummeringMessages_nb['innsendingFeilet.tekst.generell.2']);
        expect(html).not.toContain(error.message);
    });
});
