import { BarnController } from '@sif/k9-brukerdialog-prosessering-api';

import { handleApiError } from '../../shared/errorHandlers';
import { RegistrertBarn, registrerteBarnListeSchema } from './RegistrertBarn';
import { fjernTvetydigeRegistrerteBarn } from './registrerteBarnUtils';

export interface RegistrerteBarnOptions {
    fjernTvetydigeBarn?: boolean;
}

/**
 * Henter informasjon om registrerte barn fra k9-brukerdialog-prosessering-api
 *
 * @returns Promise med liste over barn
 * @throws Error hvis API-kallet feiler eller data ikke kan parses
 */
export const hentRegistrerteBarn = async ({ fjernTvetydigeBarn = false }: RegistrerteBarnOptions = {}): Promise<
    RegistrertBarn[]
> => {
    try {
        const response = await BarnController.hentBarn();
        const data = registrerteBarnListeSchema.parse(response.data);
        return fjernTvetydigeBarn ? fjernTvetydigeRegistrerteBarn(data.barn) : data.barn;
    } catch (e) {
        throw handleApiError(e, 'hentRegistrerteBarn');
    }
};
