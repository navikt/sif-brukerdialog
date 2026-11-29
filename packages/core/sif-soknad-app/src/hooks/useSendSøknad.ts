import { useAnalyticsInstance } from '@sif/analytics';
import { type ApiError, ApiErrorType, isApiAxiosError, isApiError } from '@sif/api';
import { appLogger } from '@sif/apm';
import { useMutation } from '@tanstack/react-query';

import { useSøknadSendt } from './useSøknadSendt';

interface Options {
    logPrefix?: string;
}

const logSubmitError = (error: unknown, logPrefix: string) => {
    if (!isApiError(error)) {
        appLogger.logError(`${logPrefix}: innsending feilet med uventet feil`);
    } else if (error.type === ApiErrorType.ZodValidationError) {
        appLogger.logError(`${logPrefix}: request-validering feilet for felt: ${error.message}`);
    } else if (isApiAxiosError(error)) {
        appLogger.logApiError(error.originalError, logPrefix);
    } else {
        appLogger.logError(`${logPrefix}: innsending feilet (${error.type})`);
    }
};

export const useSendSøknad = <TRequest, TError = ApiError>(
    mutationFn: (data: TRequest) => Promise<unknown>,
    options: Options = {},
) => {
    const { logSkjemaFeilet } = useAnalyticsInstance();
    const { onSøknadSendt } = useSøknadSendt();
    const { mutate, isPending, error } = useMutation<unknown, TError, TRequest>({
        mutationFn,
        onSuccess: onSøknadSendt,
        onError: (submitError) => {
            logSkjemaFeilet();
            logSubmitError(submitError, options.logPrefix ?? 'sendSøknad');
        },
    });

    return { sendSøknad: mutate, isPending, sendSøknadError: error };
};
