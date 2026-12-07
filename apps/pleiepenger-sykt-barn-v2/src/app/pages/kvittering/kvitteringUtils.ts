import { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';

/** Som v1: arbeidsgivere med arbeidsforhold i søknaden som ikke sluttet før søknadsperioden. */
export const harArbeidsgivereMedFravær = (søknadsdata: Søknadsdata): boolean =>
    (søknadsdata[SøknadStepId.ARBEIDSSITUASJON]?.arbeidsgivere ?? []).some(
        (a) => a.timerPerUke !== undefined && a.sluttetFørSøknadsperiode !== true,
    );
