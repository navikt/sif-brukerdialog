import type { StepDefinition } from '@sif/soknad-app';

import { getArbeidstidAktiviteter, skalViseArbeidstid } from '../steps/arbeidstid/arbeidstidStegUtils';
import type { Søknadsdata } from '../types/Soknadsdata';
import { SøknadStepId } from '../types/SoknadStepId';

export const erArbeidstidKomplett = (data: Søknadsdata): boolean => {
    const arbeidssituasjon = data[SøknadStepId.ARBEIDSSITUASJON];
    const arbeidstid = data[SøknadStepId.ARBEIDSTID];
    if (!arbeidssituasjon || !arbeidstid) {
        return false;
    }
    return getArbeidstidAktiviteter(arbeidssituasjon, data[SøknadStepId.KURS]?.søknadsperiode).every((aktivitet) => {
        switch (aktivitet.type) {
            case 'ANSATT':
                return arbeidstid.arbeidsgivere?.[aktivitet.id] !== undefined;
            case 'FRILANSER':
                return arbeidstid.frilans !== undefined;
            case 'SELVSTENDIG':
                return arbeidstid.selvstendig !== undefined;
        }
    });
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
        isCompleted: erArbeidstidKomplett,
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
