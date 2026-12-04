import { FeriedagMap } from '../søknad/steps/lovbestemt-ferie/LovbestemtFerieStep';
import { Arbeidsuke } from '../types';
import { getArbeidsukeFromEnkeltdagerIUken } from './getSakFromK9Sak';

export const getArbeidsukeUtenFerie = (arbeidsuke: Arbeidsuke, feriedager?: FeriedagMap): Arbeidsuke => {
    if (!feriedager) {
        return arbeidsuke;
    }

    const arbeidstidUtenFerie = Object.fromEntries(
        Object.entries(arbeidsuke.arbeidstidEnkeltdager).filter(([dato]) => feriedager[dato]?.skalHaFerie !== true),
    );

    return {
        ...getArbeidsukeFromEnkeltdagerIUken(arbeidsuke.periode, arbeidstidUtenFerie),
        isoDateRange: arbeidsuke.isoDateRange,
    };
};
