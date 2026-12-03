import { useRegistrerteBarn, useSøker } from '@sif/api/k9-brukerdialog-prosessering';
import { getSøknadInitialDataResult } from '@sif/soknad-app';

export const useInitialData = () => {
    const søker = useSøker();
    const registrerteBarn = useRegistrerteBarn(true, { fjernTvetydigeBarn: true });

    return getSøknadInitialDataResult([søker, registrerteBarn] as const, ([søkerData, barn]) => ({
        søker: søkerData,
        barn,
    }));
};
