import type { StepDefinition } from '@sif/soknad-app';

import type { Søknadsdata } from '../types/Soknadsdata';
import { SøknadStepId } from '../types/SoknadStepId';

const skalViseArbeidstid = (data: Søknadsdata) => {
    const arbeid = data[SøknadStepId.ARBEIDSSITUASJON];
    if (!arbeid) {
        return false;
    }

    if (arbeid.selvstendig.erSelvstendigNæringsdrivende) {
        return true;
    }
    if (arbeid.frilans.erFrilanser) {
        if (arbeid.frilans.jobberFortsattSomFrilans) {
            return true;
        }
        const kursStart = data[SøknadStepId.KURS]?.søknadsperiode.fraOgMed;
        if (kursStart && arbeid.frilans.sluttdato > kursStart) {
            return true;
        }
    }
    return Object.values(arbeid.arbeidsgivere ?? {}).some((item) => item.erAnsattISøknadsperiode);
};

export const søknadStepConfig: Record<SøknadStepId, StepDefinition<Søknadsdata>> = {
    [SøknadStepId.OM_BARNET]: {
        route: 'om-barnet',
        isCompleted: (data) => data[SøknadStepId.OM_BARNET] !== undefined,
    },
    [SøknadStepId.KURS]: {
        route: 'kurs',
        isCompleted: (data) => data[SøknadStepId.KURS] !== undefined,
    },
    [SøknadStepId.ARBEIDSSITUASJON]: {
        route: 'arbeidssituasjon',
        isCompleted: (data) => data[SøknadStepId.ARBEIDSSITUASJON] !== undefined,
    },
    [SøknadStepId.ARBEIDSTID]: {
        route: 'arbeidstid',
        isIncluded: skalViseArbeidstid,
        isCompleted: (data) => data[SøknadStepId.ARBEIDSTID] !== undefined,
    },
    [SøknadStepId.MEDLEMSKAP]: {
        route: 'medlemskap',
        isCompleted: (data) => data[SøknadStepId.MEDLEMSKAP] !== undefined,
    },
    [SøknadStepId.LEGEERKLÆRING]: {
        route: 'legeerklaring',
        isCompleted: (data) => data[SøknadStepId.LEGEERKLÆRING] !== undefined,
    },
    [SøknadStepId.OPPSUMMERING]: {
        route: 'oppsummering',
    },
};

export const søknadStepOrder: SøknadStepId[] = [
    SøknadStepId.OM_BARNET,
    SøknadStepId.KURS,
    SøknadStepId.ARBEIDSSITUASJON,
    SøknadStepId.ARBEIDSTID,
    SøknadStepId.MEDLEMSKAP,
    SøknadStepId.LEGEERKLÆRING,
    SøknadStepId.OPPSUMMERING,
];

export { skalViseArbeidstid };
