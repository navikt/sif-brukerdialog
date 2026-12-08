import { DateDurationMap } from '@sif/utils';

export enum GjentagelseType {
    sammeDagUtMånedFom = 'sammeDagUtMånedFom',
    heleUken = 'heleUken',
    heleMåneden = 'heleMåneden',
    sammeDagUtSøknadsperiodenFom = 'sammeDagUtSøknadsperiodenFom',
    alleDagerUtSøknadsperioden = 'alleDagerUtSøknadsperioden',
}

export interface GjentagelseEnkeltdag {
    gjentagelsetype: GjentagelseType;
}

export interface TidEnkeltdagEndring {
    dagerMedTid: DateDurationMap;
}
