import { FeriedagMap } from '../søknad/steps/lovbestemt-ferie/LovbestemtFerieStep';
import { Arbeidsuke } from '../types';

/** Fjerner feriedager fra dagene endret arbeidstid fordeles på. Normal og faktisk arbeidstid fra backend beholdes. */
export const getArbeidsukeUtenFerie = (arbeidsuke: Arbeidsuke, feriedager?: FeriedagMap): Arbeidsuke => {
    if (!feriedager) {
        return arbeidsuke;
    }

    const arbeidstidEnkeltdager = Object.fromEntries(
        Object.entries(arbeidsuke.arbeidstidEnkeltdager).filter(([dato]) => feriedager[dato]?.skalHaFerie !== true),
    );

    return {
        ...arbeidsuke,
        arbeidstidEnkeltdager,
        antallDagerMedArbeidstid: Object.keys(arbeidstidEnkeltdager).length,
    };
};
