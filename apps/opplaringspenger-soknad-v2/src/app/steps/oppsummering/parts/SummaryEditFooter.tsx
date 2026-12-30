import { FormSummary } from '@navikt/ds-react';
import { useSøknadAppContext, useStepNavigation } from '@sif/soknad-app';

import type { SøknadStepId } from '../../../types/SoknadStepId';

export const SummaryEditFooter = ({ stepId }: { stepId: SøknadStepId }) => {
    const { store } = useSøknadAppContext();
    const erStegetMed = store((state) => state.includedSteps.some((steg) => steg.stepId === stepId));
    const { navigateToStep } = useStepNavigation();
    if (!erStegetMed) {
        return null;
    }

    return (
        <FormSummary.Footer>
            <FormSummary.EditLink
                href="#"
                onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    navigateToStep(stepId);
                }}
            />
        </FormSummary.Footer>
    );
};
