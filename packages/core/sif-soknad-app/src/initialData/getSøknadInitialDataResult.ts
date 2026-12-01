import { isForbiddenApiError } from '@sif/api';

export interface SøknadInitialDataQuery<TData = unknown> {
    data: TData | undefined;
    error: unknown;
    isError: boolean;
    isLoading: boolean;
}

type QueryValues<TQueries extends readonly SøknadInitialDataQuery[]> = {
    [TIndex in keyof TQueries]: NonNullable<TQueries[TIndex]['data']>;
};

export type SøknadInitialDataResult<TData> =
    | { status: 'loading' }
    | { status: 'forbidden' }
    | { status: 'error'; errors: unknown[] }
    | { status: 'success'; data: TData };

/**
 * Bruker isLoading i stedet for isPending, slik at en avslått query (enabled: false)
 * ikke gir evig lasting.
 * @param optionalQueries ventes på, men feil ignoreres og data kan mangle
 */
export const getSøknadInitialDataResult = <TQueries extends readonly SøknadInitialDataQuery[], TData>(
    requiredQueries: TQueries,
    toData: (values: QueryValues<TQueries>) => TData,
    optionalQueries: readonly SøknadInitialDataQuery[] = [],
): SøknadInitialDataResult<TData> => {
    if ([...requiredQueries, ...optionalQueries].some((query) => query.isLoading)) {
        return { status: 'loading' };
    }

    const errors = requiredQueries.filter((query) => query.isError).map((query) => query.error);
    if (errors.length > 0) {
        return errors.some(isForbiddenApiError) ? { status: 'forbidden' } : { status: 'error', errors };
    }

    if (requiredQueries.some((query) => query.data === undefined || query.data === null)) {
        return { status: 'error', errors: [new Error('Nødvendig data mangler')] };
    }

    const values = requiredQueries.map((query) => query.data) as QueryValues<TQueries>;
    return { status: 'success', data: toData(values) };
};
