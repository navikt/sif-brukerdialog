import { ApiErrorType } from '@sif/api';
import { describe, expect, it } from 'vitest';

import { getSøknadInitialDataResult, type SøknadInitialDataQuery } from '../getSøknadInitialDataResult';

const success = <TData,>(data: TData): SøknadInitialDataQuery<TData> => ({
    data,
    error: null,
    isError: false,
    isLoading: false,
});

describe('getSøknadInitialDataResult', () => {
    it('returnerer data i samme rekkefølge som queryene', () => {
        const result = getSøknadInitialDataResult([success('søker'), success(['barn'])] as const, ([søker, barn]) => ({
            søker,
            barn,
        }));

        expect(result).toEqual({ status: 'success', data: { søker: 'søker', barn: ['barn'] } });
    });

    it('returnerer loading mens et påkrevd kall laster', () => {
        const result = getSøknadInitialDataResult(
            [success('søker'), { ...success('barn'), isLoading: true }] as const,
            ([søker, barn]) => ({ søker, barn }),
        );

        expect(result).toEqual({ status: 'loading' });
    });

    it('returnerer forbidden ved manglende tilgang', () => {
        const error = {
            context: 'test',
            originalError: { isAxiosError: true, response: { status: 403 } },
            type: ApiErrorType.NetworkError,
            message: 'forbidden',
        };
        const query: SøknadInitialDataQuery = {
            data: undefined,
            error,
            isError: true,
            isLoading: false,
        };

        const result = getSøknadInitialDataResult([query] as const, ([data]) => data);

        expect(result).toEqual({ status: 'forbidden' });
    });

    it('returnerer error når påkrevd data mangler', () => {
        const result = getSøknadInitialDataResult(
            [{ ...success('søker'), data: undefined }] as const,
            ([søker]) => søker,
        );

        expect(result.status).toBe('error');
    });

    it('venter på valgfrie kall, men ignorerer feil fra dem', () => {
        const feilet: SøknadInitialDataQuery = { data: undefined, error: new Error(), isError: true, isLoading: false };

        expect(
            getSøknadInitialDataResult([success('søker')] as const, ([søker]) => søker, [{ ...feilet, isLoading: true }]),
        ).toEqual({ status: 'loading' });
        expect(getSøknadInitialDataResult([success('søker')] as const, ([søker]) => søker, [feilet])).toEqual({
            status: 'success',
            data: 'søker',
        });
    });
});
