import { StepDefinition } from '@sif/soknad-app';

import { Søknadsdata } from '../types/Soknadsdata';
import { SøknadStepId } from '../types/SoknadStepId';

const isCompleted = (søknadsdata: Søknadsdata, stepId: Exclude<SøknadStepId, SøknadStepId.OPPSUMMERING>) =>
    søknadsdata[stepId] !== undefined;

export const søknadStepConfig: Record<SøknadStepId, StepDefinition<Søknadsdata>> = {
    [SøknadStepId.OPPLYSNINGER_OM_BARNET]: {
        route: 'opplysninger-om-barnet',
        isCompleted: (s) => isCompleted(s, SøknadStepId.OPPLYSNINGER_OM_BARNET),
    },
    [SøknadStepId.TIDSROM]: {
        route: 'tidsrom',
        isCompleted: (s) => isCompleted(s, SøknadStepId.TIDSROM),
    },
    [SøknadStepId.ARBEIDSSITUASJON]: {
        route: 'arbeidssituasjon',
        isCompleted: (s) => isCompleted(s, SøknadStepId.ARBEIDSSITUASJON),
    },
    [SøknadStepId.ARBEIDSTID]: {
        route: 'arbeidstid',
        // Midlertidig inkludert for klikkbar flyt frem til arbeidssituasjon er implementert.
        isIncluded: () => true,
        isCompleted: (s) => isCompleted(s, SøknadStepId.ARBEIDSTID),
    },
    [SøknadStepId.OMSORGSTILBUD]: {
        route: 'omsorgstilbud',
        isCompleted: (s) => isCompleted(s, SøknadStepId.OMSORGSTILBUD),
    },
    [SøknadStepId.NATTEVÅK_OG_BEREDSKAP]: {
        route: 'nattevak-og-beredskap',
        // Midlertidig inkludert frem til omsorgstilbud er implementert.
        isIncluded: () => true,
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
    SøknadStepId.TIDSROM,
    SøknadStepId.ARBEIDSSITUASJON,
    SøknadStepId.ARBEIDSTID,
    SøknadStepId.OMSORGSTILBUD,
    SøknadStepId.NATTEVÅK_OG_BEREDSKAP,
    SøknadStepId.MEDLEMSKAP,
    SøknadStepId.LEGEERKLÆRING,
    SøknadStepId.OPPSUMMERING,
];
