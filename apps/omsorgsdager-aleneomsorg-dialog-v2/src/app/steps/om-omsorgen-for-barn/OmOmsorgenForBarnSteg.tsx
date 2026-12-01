import { SøknadStepId } from '@app/types/SoknadStepId';
import { SøknadStep } from '@sif/soknad-app';

import { OmOmsorgenForBarnForm } from './OmOmsorgenForBarnForm';

export const OmOmsorgenForBarnSteg = () => (
    <SøknadStep stepId={SøknadStepId.OM_OMSORGEN_FOR_BARN}>
        <OmOmsorgenForBarnForm />
    </SøknadStep>
);
