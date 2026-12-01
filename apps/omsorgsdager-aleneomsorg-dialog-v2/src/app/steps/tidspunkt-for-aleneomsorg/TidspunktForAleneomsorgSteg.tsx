import { SøknadStepId } from '@app/types/SoknadStepId';
import { SøknadStep } from '@sif/soknad-app';

import { TidspunktForAleneomsorgForm } from './TidspunktForAleneomsorgForm';

export const TidspunktForAleneomsorgSteg = () => (
    <SøknadStep stepId={SøknadStepId.TIDSPUNKT_FOR_ALENEOMSORG}>
        <TidspunktForAleneomsorgForm />
    </SøknadStep>
);
