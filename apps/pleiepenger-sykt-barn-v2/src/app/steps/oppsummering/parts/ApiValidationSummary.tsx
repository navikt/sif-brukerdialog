import { AppText, useAppIntl } from '@app/i18n';
import { BodyLong, ErrorSummary, Link } from '@navikt/ds-react';
import { useStepNavigation } from '@sif/soknad-app';

import type { ApiValidationError } from '../validateSoknadDTO';

export const ApiValidationSummary = ({ errors }: { errors: ApiValidationError[] }) => {
    const { text } = useAppIntl();
    const { navigateToStep } = useStepNavigation();

    if (errors.length === 0) {
        return null;
    }

    return (
        <ErrorSummary heading={text('oppsummeringSteg.validering.tittel')}>
            {errors.map(({ stepId, messageKey }, index) => (
                <BodyLong as="div" key={index}>
                    <p>
                        <AppText id={messageKey} />
                    </p>
                    <p>
                        <AppText id="oppsummeringSteg.validering.navigasjonTilStegInfo" />
                    </p>
                    <Link
                        href="#"
                        onClick={(event) => {
                            event.preventDefault();
                            navigateToStep(stepId);
                        }}>
                        <AppText id="oppsummeringSteg.validering.navigasjonTilStegGåTil" /> &quot;
                        {text(`step.${stepId}.title`)}&quot;
                    </Link>
                </BodyLong>
            ))}
        </ErrorSummary>
    );
};
