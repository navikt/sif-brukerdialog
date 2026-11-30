import { QueryClient, QueryClientProvider, useMutation } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { SØKNAD_INNSENDING_MUTATION_KEY } from '../useSendSøknad';
import { useSøknadInnsendingPågår } from '../useSøknadInnsendingPågår';

describe('useSøknadInnsendingPågår', () => {
    it('oppdager innsending selv etter at mutasjonsobservatøren unmountes', async () => {
        const queryClient = new QueryClient({
            defaultOptions: { mutations: { retry: false } },
        });
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        );
        let resolveSubmission: (() => void) | undefined;
        const mutationFn = () =>
            new Promise<void>((resolve) => {
                resolveSubmission = resolve;
            });

        const mutationObserver = renderHook(
            () =>
                useMutation({
                    mutationKey: SØKNAD_INNSENDING_MUTATION_KEY,
                    mutationFn,
                }),
            { wrapper },
        );

        act(() => mutationObserver.result.current.mutate());
        await waitFor(() => expect(resolveSubmission).toBeDefined());
        mutationObserver.unmount();

        const submissionStatus = renderHook(useSøknadInnsendingPågår, { wrapper });
        expect(submissionStatus.result.current).toBe(true);

        await act(async () => resolveSubmission?.());
        await waitFor(() => expect(submissionStatus.result.current).toBe(false));
    });
});
