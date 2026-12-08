import { useQuery } from '@tanstack/react-query';

import { sifApiQueryKeys } from '../../queryKeys';
import { ApiError } from '../../shared/errorHandlers';
import { RegistrertBarn } from './RegistrertBarn';
import { hentRegistrerteBarn, RegistrerteBarnOptions } from './registrerteBarnApi';

/**
 * Hook for å hente informasjon om registrerte barn fra k9-brukerdialog-prosessering-api
 *
 * Barndata endrer seg sjelden i løpet av en brukerøkt, så vi bruker maksimal caching:
 * - staleTime: Infinity - Data er alltid fresh
 * - gcTime: Infinity - Holder data i cache til appen lukkes
 * - Ingen refetch på focus/mount/reconnect
 */
export const useRegistrerteBarn = (enabled = true, { fjernTvetydigeBarn = false }: RegistrerteBarnOptions = {}) => {
    return useQuery<RegistrertBarn[], ApiError>({
        queryKey: [...sifApiQueryKeys.barn, { fjernTvetydigeBarn }],
        queryFn: () => hentRegistrerteBarn({ fjernTvetydigeBarn }),
        enabled,
        staleTime: Infinity, // Data er alltid fresh - endrer seg sjelden
        retry: 1,
    });
};
