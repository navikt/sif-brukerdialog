import type { k9Sak } from '@sif/k9-sak-innsyn-api';
import type { MellomlagringBlob } from '@sif/soknad-app';

import type { KursSøknadsdata } from '../types/Soknadsdata';
import { SøknadStepId } from '../types/SoknadStepId';

/** Forkaster mellomlagringen hvis institusjonen brukeren valgte, ikke lenger finnes i listen. */
export const validateMellomlagring = (
    blob: MellomlagringBlob,
    institusjoner: Array<Pick<k9Sak.Opplæringsinstitusjon, 'uuid'>>,
): MellomlagringBlob | null => {
    const kurs = blob.søknadsdata[SøknadStepId.KURS] as KursSøknadsdata | undefined;
    if (kurs?.institusjonUuid && !institusjoner.some(({ uuid }) => uuid === kurs.institusjonUuid)) {
        return null;
    }
    return blob;
};
