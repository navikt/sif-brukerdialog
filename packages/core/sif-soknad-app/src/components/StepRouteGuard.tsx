import { matchPath, Navigate, Outlet, useLocation } from 'react-router-dom';

import { IncludedStep } from '../types';
import { buildStepPath } from '../utils/routeUtils';

interface Props {
    steps: IncludedStep[];
    resumeStepId?: string;
    isInitialized?: boolean;
    basePath?: string;
    initialPath?: string;
}

/**
 * Guard for søknadssteg. Venter på at storen er initialisert, deretter:
 * - Redirecter til initialPath hvis resumeStepId ikke er satt
 * - Redirecter til resumeStepId hvis URL-en peker på et ikke-inkludert steg
 * - Redirecter til første uferdige steg hvis bruker prøver å hoppe over uferdige steg
 * - Redirecter til resumeStepId hvis bruker prøver å gå forbi steget som skal fylles ut nå,
 *   f.eks. med browser forward etter å ha sendt inn et tidligere steg på nytt
 */
export const StepRouteGuard = ({
    steps,
    resumeStepId,
    isInitialized = true,
    basePath = '/soknad',
    initialPath = '/',
}: Props) => {
    const location = useLocation();

    if (!isInitialized) {
        return null;
    }

    if (!resumeStepId) {
        return <Navigate to={initialPath} replace />;
    }

    const stepAtPath = steps.find((s) =>
        matchPath({ path: buildStepPath(basePath, s.stepRoute), end: false }, location.pathname),
    );

    if (!stepAtPath) {
        const resumeRoute = steps.find((s) => s.stepId === resumeStepId)?.stepRoute;
        const fallbackRoute = resumeRoute ?? steps[0]?.stepRoute;
        if (fallbackRoute) {
            return <Navigate to={buildStepPath(basePath, fallbackRoute)} replace />;
        }
        return <Navigate to={initialPath} replace />;
    }

    const stepIndex = steps.indexOf(stepAtPath);
    const firstIncompleteStep = steps.slice(0, stepIndex).find((s) => !s.completed);
    if (firstIncompleteStep) {
        return <Navigate to={buildStepPath(basePath, firstIncompleteStep.stepRoute)} replace />;
    }

    const resumeStep = steps.find((s) => s.stepId === resumeStepId);
    if (resumeStep && stepIndex > steps.indexOf(resumeStep)) {
        return <Navigate to={buildStepPath(basePath, resumeStep.stepRoute)} replace />;
    }

    return <Outlet />;
};
