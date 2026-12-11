import { Box } from '@navikt/ds-react';
import { ProgressStep } from '@navikt/sif-common-ui';
import { ApplikasjonHendelse, useAnalyticsInstance } from '@sif/analytics';
import { StepPage } from '@sif/soknad-ui/pages';
import { useIntl } from 'react-intl';
import { useNavigate } from 'react-router-dom';

import { InconsistentFormValuesMessage } from '../consistency/InconsistentFormValuesMessage';
import { useSøknadStepFormContext } from '../consistency/SøknadStepFormContext';
import { useSøknadAppContext } from '../context/SøknadAppContext';
import { useCheckConsistency } from '../hooks/useCheckConsistency';
import { useMellomlagring } from '../hooks/useMellomlagring';
import { useSøknadInnsendingPågår } from '../hooks/useSøknadInnsendingPågår';
import { SøknadStepProps } from '../types';
import { buildStepPath } from '../utils/routeUtils';
import { SøknadStepContext } from './SøknadStepContext';

/**
 * Wrapper-komponent for ett søknadssteg.
 *
 * - Henter steg-tittel fra IntlProvider via nøkkelen `step.${stepId}.title`
 * - Bygger progress-stepper fra inkluderte steg
 * - Håndterer "avbryt" (slett mellomlagring + gå til forsiden) og
 *   "fortsett senere" (lagre + naviger til Min side)
 *
 * Konsistenssjekken (browser back/forward) kjøres én gang her og deles
 * ned til SøknadStepForm via SøknadStepContext — app-utvikler trenger
 * ikke forholde seg til dette.
 */
export const SøknadStep = ({ stepId, children }: SøknadStepProps) => {
    const intl = useIntl();
    const navigate = useNavigate();
    const { store, config, basePath, applicationTitle, resumeLaterUrl, slettMellomlagring } = useSøknadAppContext();

    const includedSteps = store((s) => s.includedSteps);
    const reset = store((s) => s.reset);
    const { clearAllFormValues } = useSøknadStepFormContext();
    // SøknadStep ligger utenfor sin egen SøknadStepContext, så stepId sendes inn eksplisitt.
    const { lagre } = useMellomlagring(stepId);
    const innsendingPågår = useSøknadInnsendingPågår();

    const steps: ProgressStep[] = includedSteps.map((s, index) => ({
        id: s.stepId,
        index,
        label: intl.formatMessage({ id: `step.${s.stepId}.title` }),
        completed: s.completed,
    }));

    const documentTitle = intl.formatMessage({ id: `step.${stepId}.title` });

    // Konsistenssjekken beregnes én gang her og deles ned til SøknadStepForm
    // via SøknadStepContext. undefined betyr ingen inkonsistens (eller at
    // formValuesToSøknadsdata ikke er satt på SøknadProvider).
    const inconsistentStepId = useCheckConsistency(stepId);
    const { logHendelse } = useAnalyticsInstance();

    const onStepSelect = (selectedStepId: string) => {
        if (innsendingPågår) {
            return;
        }
        const route = config[selectedStepId]?.route;
        if (route) {
            // Navigasjon: bruker klikker på et steg i progress-stepperen.
            navigate(buildStepPath(basePath, route));
        }
    };

    const onAbort = async () => {
        if (innsendingPågår) {
            return;
        }
        await logHendelse(ApplikasjonHendelse.avbryt);
        await slettMellomlagring();
        reset();
        clearAllFormValues();
        // Navigasjon: bruker avbryter søknaden — tilbake til forsiden.
        navigate('/');
    };

    const onResumeLater = async () => {
        if (innsendingPågår) {
            return;
        }
        await logHendelse(ApplikasjonHendelse.fortsettSenere);
        await lagre();
        // Navigasjon: bruker vil fortsette senere — full page redirect til Min side.
        window.location.href = resumeLaterUrl;
    };

    return (
        <SøknadStepContext.Provider value={{ stepId, inconsistentStepId }}>
            <StepPage
                documentTitle={documentTitle}
                applicationTitle={applicationTitle}
                stepId={stepId}
                steps={steps}
                navigationDisabled={innsendingPågår}
                onStepSelect={onStepSelect}
                onAbort={onAbort}
                onResumeLater={onResumeLater}>
                {inconsistentStepId ? (
                    <Box marginBlock="space-0 space-32">
                        <InconsistentFormValuesMessage
                            stepId={inconsistentStepId}
                            stepTitle={intl.formatMessage({ id: `step.${inconsistentStepId}.title` })}
                            onNavigateToStep={() => {
                                const route = config[inconsistentStepId]?.route;
                                if (route) navigate(buildStepPath(basePath, route));
                            }}
                        />
                    </Box>
                ) : null}
                {children}
            </StepPage>
        </SøknadStepContext.Provider>
    );
};
