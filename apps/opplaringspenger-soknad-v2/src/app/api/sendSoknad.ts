import { commonRequestHeaders, handleApiError } from '@sif/api';
import { opplaeringspenger } from '@sif/k9-brukerdialog-prosessering-api';

import type { SøknadApiData } from '../types/SoknadApiData';

export const sendSøknad = async (data: SøknadApiData): Promise<void> => {
    try {
        await opplaeringspenger.OpplÆringspengerSØknadController.innsendingOpplæringspengerSøknad({
            body: data,
            headers: commonRequestHeaders,
        });
    } catch (error) {
        throw handleApiError(error, 'sendSøknad');
    }
};
