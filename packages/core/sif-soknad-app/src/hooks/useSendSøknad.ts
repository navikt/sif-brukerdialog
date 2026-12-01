import { useAnalyticsInstance } from '@sif/analytics';
import { ApiError, ApiErrorType, isApiAxiosError, isApiError } from '@sif/api';
import { appLogger } from '@sif/apm';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useSøknadSendt } from './useSøknadSendt';

export const SØKNAD_INNSENDING_MUTATION_KEY = ['søknad', 'innsending'] as const;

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
    const queryClient = useQueryClient();
    const { mutate, error } = useMutation<unknown, TError, TRequest>({
        mutationKey: SØKNAD_INNSENDING_MUTATION_KEY,
        mutationFn,
        onSuccess: onSøknadSendt,
        onError: (submitError) => {
            logSkjemaFeilet();
            logSubmitError(submitError, options.logPrefix ?? 'sendSøknad');
        },
    });
    const sendSøknad = (data: TRequest) => {
        if (queryClient.isMutating({ mutationKey: SØKNAD_INNSENDING_MUTATION_KEY }) === 0) {
            mutate(data);
        }
    };

    return { sendSøknad, sendSøknadError: error };
};
