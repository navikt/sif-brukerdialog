import { formatName } from '@sif/utils';

import { RegistrertBarn } from './RegistrertBarn';

const getVisningsnøkkel = (barn: RegistrertBarn): string => JSON.stringify([formatName(barn), barn.fødselsdato]);

export const fjernTvetydigeRegistrerteBarn = (barn: RegistrertBarn[]): RegistrertBarn[] => {
    const antallPerVisningsnøkkel = new Map<string, number>();
    for (const registrertBarn of barn) {
        const nøkkel = getVisningsnøkkel(registrertBarn);
        antallPerVisningsnøkkel.set(nøkkel, (antallPerVisningsnøkkel.get(nøkkel) ?? 0) + 1);
    }
    return barn.filter((registrertBarn) => antallPerVisningsnøkkel.get(getVisningsnøkkel(registrertBarn)) === 1);
};
