import { StepDefinition } from '@sif/soknad-app';

import { skalViseArbeidstid } from '../steps/arbeidstid/arbeidstidStegUtils';
import { skalViseNattevåkOgBeredskap } from '../steps/omsorgstilbud/omsorgstilbudStegUtils';
import { Søknadsdata } from '../types/Soknadsdata';
import { SøknadStepId } from '../types/SoknadStepId';

const isCompleted = (søknadsdata: Søknadsdata, stepId: Exclude<SøknadStepId, SøknadStepId.OPPSUMMERING>) =>
    søknadsdata[stepId] !== undefined;

export const søknadStepConfig: Record<SøknadStepId, StepDefinition<Søknadsdata>> = {
    [SøknadStepId.OPPLYSNINGER_OM_BARNET]: {
        route: 'opplysninger-om-barnet',
        isCompleted: (s) => isCompleted(s, SøknadStepId.OPPLYSNINGER_OM_BARNET),
    },
    [SøknadStepId.SOKNADSPERIODE]: {
        route: 'soknadsperiode',
        isCompleted: (s) => isCompleted(s, SøknadStepId.SOKNADSPERIODE),
    },
    [SøknadStepId.ARBEIDSSITUASJON]: {
        route: 'arbeidssituasjon',
        isCompleted: (s) => isCompleted(s, SøknadStepId.ARBEIDSSITUASJON),
    },
    [SøknadStepId.ARBEIDSTID]: {
        route: 'arbeidstid',
        isIncluded: skalViseArbeidstid,
        isCompleted: (s) => isCompleted(s, SøknadStepId.ARBEIDSTID),
    },
    [SøknadStepId.OMSORGSTILBUD]: {
        route: 'omsorgstilbud',
        isCompleted: (s) => isCompleted(s, SøknadStepId.OMSORGSTILBUD),
    },
    [SøknadStepId.NATTEVÅK_OG_BEREDSKAP]: {
        route: 'nattevak-og-beredskap',
        isIncluded: skalViseNattevåkOgBeredskap,
        isCompleted: (s) => isCompleted(s, SøknadStepId.NATTEVÅK_OG_BEREDSKAP),
    },
    [SøknadStepId.MEDLEMSKAP]: {
        route: 'medlemskap',
        isCompleted: (s) => isCompleted(s, SøknadStepId.MEDLEMSKAP),
    },
    [SøknadStepId.LEGEERKLÆRING]: {
        route: 'legeerklaering',
        isCompleted: (s) => isCompleted(s, SøknadStepId.LEGEERKLÆRING),
    },
    [SøknadStepId.OPPSUMMERING]: {
        route: 'oppsummering',
    },
};

export const søknadStepOrder: SøknadStepId[] = [
    SøknadStepId.OPPLYSNINGER_OM_BARNET,
    SøknadStepId.SOKNADSPERIODE,
    SøknadStepId.ARBEIDSSITUASJON,
    SøknadStepId.ARBEIDSTID,
    SøknadStepId.OMSORGSTILBUD,
    SøknadStepId.NATTEVÅK_OG_BEREDSKAP,
    SøknadStepId.MEDLEMSKAP,
    SøknadStepId.LEGEERKLÆRING,
    SøknadStepId.OPPSUMMERING,
];
