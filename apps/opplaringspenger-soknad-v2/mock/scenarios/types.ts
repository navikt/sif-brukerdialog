import type { ArbeidsgivereDto, BarnOppslag, Søker } from '@sif/k9-brukerdialog-prosessering-api';

export enum ScenarioType {
    default = 'default',
    ingenRegistrerteBarn = 'ingenRegistrerteBarn',
    frilansoppdrag = 'frilansoppdrag',
    ingenArbeidsgiver = 'ingenArbeidsgiver',
    arbeidsgivereFeiler = 'arbeidsgivereFeiler',
    initialDataFeiler = 'initialDataFeiler',
    v1Utkast = 'v1Utkast',
    vedleggMangler = 'vedleggMangler',
    vedleggskontrollFeiler = 'vedleggskontrollFeiler',
}

export interface Institusjon {
    uuid: string;
    navn: string;
    perioder: Array<{ fom: string; tom: string }>;
}

export interface ScenarioData {
    søker: Søker;
    barn: { barn: BarnOppslag[] };
    arbeidsgivere: ArbeidsgivereDto;
    institusjoner: Institusjon[];
    mellomlagring?: Record<string, unknown>;
    initialDataFeiler?: boolean;
    feilVedHentingAvArbeidsgivere?: boolean;
    vedleggMangler?: boolean;
    gjenståendeFeilIVedleggskontroll?: number;
}
