import { useIsMutating } from '@tanstack/react-query';

import { SØKNAD_INNSENDING_MUTATION_KEY } from './useSendSøknad';

export const useSøknadInnsendingPågår = (): boolean =>
    useIsMutating({ mutationKey: SØKNAD_INNSENDING_MUTATION_KEY }) > 0;
