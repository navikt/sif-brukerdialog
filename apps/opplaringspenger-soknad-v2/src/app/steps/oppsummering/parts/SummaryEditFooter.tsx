import { FormSummary } from '@navikt/ds-react';
import { useStepNavigation } from '@sif/soknad-app';

import type { SøknadStepId } from '../../../types/SoknadStepId';

export const SummaryEditFooter = ({ stepId }: { stepId: SøknadStepId }) => {
    const { navigateToStep } = useStepNavigation();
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
