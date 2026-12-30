import { commonRequestHeaders, handleApiError } from '@sif/api';
import { useRegistrerteBarn, useSøker } from '@sif/api/k9-brukerdialog-prosessering';
import { k9Sak } from '@sif/k9-sak-innsyn-api';
import { getSøknadInitialDataResult } from '@sif/soknad-app';
import { useQuery } from '@tanstack/react-query';

export const useInitialData = () => {
    const søker = useSøker();
    const registrerteBarn = useRegistrerteBarn();
    const institusjoner = useQuery({
        queryKey: ['opplaringsinstitusjoner', 'aktive'],
        queryFn: async () => {
            try {
                const response = await k9Sak.K9SakController.hentAktiveOpplæringsinstitusjoner({
                    headers: commonRequestHeaders,
                });
                return response.data;
            } catch (e) {
                throw handleApiError(e, 'hentOpplæringsinstitusjoner');
            }
        },
        staleTime: Infinity,
    });

    return getSøknadInitialDataResult(
        [søker, registrerteBarn, institusjoner] as const,
        ([søkerData, registrerteBarnData, institusjonerData]) => ({
            søker: søkerData,
            registrerteBarn: registrerteBarnData,
            institusjoner: institusjonerData,
        }),
    );
};
