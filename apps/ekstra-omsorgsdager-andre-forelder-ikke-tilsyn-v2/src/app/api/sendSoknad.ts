import { commonRequestHeaders, handleApiError } from '@sif/api';
import { omsorgspengerMidlertidigAlene } from '@sif/k9-brukerdialog-prosessering-api';

import type { SøknadApiData } from '../types/SoknadApiData';

export const sendSoknad = async (data: SøknadApiData): Promise<void> => {
    try {
        await omsorgspengerMidlertidigAlene.OmsorgspengerMidlertidigAleneController.innsendingOmsorgspengerMidlertidigAleneSøknad(
            {
                body: data,
                headers: commonRequestHeaders,
            },
        );
    } catch (error) {
        throw handleApiError(error, 'sendSoknad');
    }
};
