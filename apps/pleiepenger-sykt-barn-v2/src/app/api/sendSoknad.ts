import { commonRequestHeaders, handleApiError } from '@sif/api';
import { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';

export const sendSøknad = async (
    data: pleiepengerSyktBarnSoknad.PleiepengerSyktBarnSøknadWritable,
): Promise<void> => {
    try {
        await pleiepengerSyktBarnSoknad.PleiepengerSyktBarnController.innsendingPleiepengerSyktBarnSøknad({
            body: data,
            headers: commonRequestHeaders,
        });
    } catch (error) {
        throw handleApiError(error, 'sendSøknad');
    }
};
