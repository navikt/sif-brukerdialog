import { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';

export const harArbeidsgivereMedFravær = (søknadsdata: Søknadsdata): boolean =>
    (søknadsdata[SøknadStepId.ARBEIDSSITUASJON]?.arbeidsgivere ?? []).some((a) => a.timerPerUke !== undefined);
