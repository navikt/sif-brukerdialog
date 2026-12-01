import { useAnalyticsInstance } from '@sif/analytics';
import { type ApiError, ApiErrorType } from '@sif/api';
import { appLogger } from '@sif/apm';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { SØKNAD_INNSENDING_MUTATION_KEY, useSendSøknad } from '../useSendSøknad';
import { useSøknadSendt } from '../useSøknadSendt';

type Request = { value: string };
type MutationOptions = {
    mutationKey: readonly unknown[];
    mutationFn: (data: Request) => Promise<void>;
    onSuccess: () => void;
    onError: (error: ApiError) => void;
};

const mocks = vi.hoisted(() => ({
    isApiAxiosError: vi.fn(),
    logSkjemaFeilet: vi.fn(),
    onSøknadSendt: vi.fn(),
    logError: vi.fn(),
    logApiError: vi.fn(),
    mutate: vi.fn(),
    isMutating: vi.fn(),
}));

vi.mock('@sif/api', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@sif/api')>()),
    isApiAxiosError: mocks.isApiAxiosError,
}));
vi.mock('@sif/apm', () => ({ appLogger: { logError: mocks.logError, logApiError: mocks.logApiError } }));
vi.mock('@sif/analytics', () => ({
    useAnalyticsInstance: () => ({ logSkjemaFeilet: mocks.logSkjemaFeilet }),
}));
vi.mock('../useSøknadSendt', () => ({
    useSøknadSendt: () => ({ onSøknadSendt: mocks.onSøknadSendt }),
}));

let mutationOptions: MutationOptions;
let mutationError: ApiError | null = null;

vi.mock('@tanstack/react-query', () => ({
    useMutation: vi.fn((options: MutationOptions) => {
        mutationOptions = options;
        return { mutate: mocks.mutate, isPending: false, error: mutationError };
    }),
    useQueryClient: () => ({ isMutating: mocks.isMutating }),
}));

describe('useSendSøknad', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mutationError = null;
        mocks.isMutating.mockReturnValue(0);
    });

    it('sender data og markerer søknaden som sendt ved vellykket innsending', async () => {
        const mutationFn = vi.fn().mockResolvedValue(undefined);
        const { sendSøknad, sendSøknadError } = useSendSøknad<Request>(mutationFn);

        const data = { value: 'test' };
        await mutationOptions.mutationFn(data);
        mutationOptions.onSuccess();

        sendSøknad(data);

        expect(mocks.mutate).toHaveBeenCalledWith(data);
        expect(sendSøknadError).toBeNull();
        expect(mutationOptions.mutationKey).toBe(SØKNAD_INNSENDING_MUTATION_KEY);
        expect(mutationFn).toHaveBeenCalledWith(data);
        expect(useSøknadSendt().onSøknadSendt).toHaveBeenCalledOnce();
    });

    it('starter ikke en ny innsending mens en annen innsending pågår', () => {
        mocks.isMutating.mockReturnValue(1);
        const { sendSøknad } = useSendSøknad<Request>(vi.fn());

        sendSøknad({ value: 'test' });

        expect(mocks.mutate).not.toHaveBeenCalled();
    });

    it('logger teknisk feilmelding ved request-valideringsfeil', () => {
        const error = {
            type: ApiErrorType.ZodValidationError,
            context: 'sendSøknad',
            originalError: new Error(),
            message: 'startdato: Invalid input',
        } satisfies ApiError;

        useSendSøknad<Request>(vi.fn());
        mutationOptions.onError(error);

        expect(useAnalyticsInstance().logSkjemaFeilet).toHaveBeenCalledOnce();
        expect(appLogger.logError).toHaveBeenCalledWith(
            'sendSøknad: request-validering feilet for felt: startdato: Invalid input',
        );
    });

    it('logger opprinnelig feil ved API-feil og returnerer mutation-feilen', () => {
        const originalError = new Error('Nettverksfeil');
        const error = {
            type: ApiErrorType.NetworkError,
            context: 'sendSøknad',
            originalError,
            message: 'Nettverksfeil',
        } as ApiError;
        mutationError = error;
        mocks.isApiAxiosError.mockReturnValue(true);

        const { sendSøknadError } = useSendSøknad<Request>(vi.fn());
        mutationOptions.onError(error);

        expect(sendSøknadError).toBe(error);
        expect(appLogger.logApiError).toHaveBeenCalledWith(originalError, 'sendSøknad');
    });
});
