import { useDagensDato, useRegistrerteBarn, useSøker } from '@sif/api/k9-brukerdialog-prosessering';
import { useTilgjengeligAktivitetspengerSøknad } from '@sif/api/ung-brukerdialog';
import { kontonummerFallback, useKontonummer } from '@sif/api/ung-deltakelse-opplyser-deltaker';
import { getSøknadInitialDataResult } from '@sif/soknad-app';

export const useInitialData = () => {
    const søker = useSøker();
    const tilgjengeligSøknad = useTilgjengeligAktivitetspengerSøknad();
    const registrerteBarn = useRegistrerteBarn();
    const kontonummer = useKontonummer();
    const dagensDato = useDagensDato();

    return getSøknadInitialDataResult(
        [søker, registrerteBarn, tilgjengeligSøknad, dagensDato] as const,
        ([søkerData, barn, tilgjengelig, dato]) => ({
            søker: søkerData,
            barn,
            kontonummer: kontonummer.data ?? kontonummerFallback,
            tilgjengeligSøknad: tilgjengelig,
            dagensDato: dato,
        }),
        [kontonummer],
    );
};
