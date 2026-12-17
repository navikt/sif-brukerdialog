import { ApiErrorType, isApiAxiosError, isApiError } from '@sif/api';
import { appLogger } from '@sif/apm';
import {
    IngenTilgangPage,
    type IngenTilgangVeiledning,
    InitialDataErrorPage,
    LoadingPage,
} from '@sif/soknad-ui';
import { type ReactNode, useEffect, useRef } from 'react';

import type { SøknadInitialDataResult } from '../initialData/getSøknadInitialDataResult';

interface Props<TData> {
    applicationTitle: string;
    result: SøknadInitialDataResult<TData>;
    /** Viser veiledning om underskrift og vei videre for søkere under 18 år ved manglende tilgang. */
    veiledningForSøkereUnder18År?: IngenTilgangVeiledning;
    children: (data: TData) => ReactNode;
}

const InitialDataError = ({ errors, applicationTitle }: { errors: unknown[]; applicationTitle: string }) => {
    const erLogget = useRef(false);

    useEffect(() => {
        if (erLogget.current) {
            return;
        }
        erLogget.current = true;

        for (const error of errors) {
            if (!isApiError(error)) {
                appLogger.logError('fetchInitialData: nødvendig data mangler eller uventet klientfeil');
            } else if (error.type === ApiErrorType.ZodValidationError) {
                appLogger.logError('fetchInitialData: responsvalidering feilet');
            } else if (isApiAxiosError(error)) {
                appLogger.logApiError(error.originalError, 'fetchInitialData');
            } else {
                appLogger.logError(`fetchInitialData: innlasting feilet (${error.type})`);
            }
        }
    }, [errors]);

    return <InitialDataErrorPage applicationTitle={applicationTitle} />;
};

export const SøknadInitialDataLoader = <TData,>({
    applicationTitle,
    result,
    veiledningForSøkereUnder18År,
    children,
}: Readonly<Props<TData>>) => {
    switch (result.status) {
        case 'loading':
            return <LoadingPage applicationTitle={applicationTitle} />;
        case 'forbidden':
            return (
                <IngenTilgangPage
                    applicationTitle={applicationTitle}
                    veiledningForSøkereUnder18År={veiledningForSøkereUnder18År}
                />
            );
        case 'error':
            return <InitialDataError errors={result.errors} applicationTitle={applicationTitle} />;
        case 'success':
            return children(result.data);
    }
};
