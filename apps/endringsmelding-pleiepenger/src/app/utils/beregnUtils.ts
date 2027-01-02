import { ArbeidstidEndring, DurationMedSekunder } from '@app/types';
import { decimalDurationToDuration, Duration, durationToDecimalDuration } from '@navikt/sif-common-utils';

import { durationToSeconds, secondsToDuration } from './durationMedSekunderUtils';

export const beregnEndretArbeidstidForUke = (
    endring: ArbeidstidEndring,
    antallDagerMedArbeidstid: number,
): DurationMedSekunder => {
    return getTimerPerUkeFraTimerPerDag(
        beregnEndretFaktiskArbeidstidPerDag(endring, antallDagerMedArbeidstid),
        antallDagerMedArbeidstid,
    );
};

export const beregnEndretFaktiskArbeidstidPerDag = (
    endring: ArbeidstidEndring,
    antallDager: number,
): DurationMedSekunder => {
    return beregnSnittTimerPerDag(decimalDurationToDuration(endring.timer), antallDager);
};

export const beregnSnittTimerPerDag = (
    timerIPeriode: DurationMedSekunder,
    antallDager: number,
): DurationMedSekunder => {
    return secondsToDuration(Math.round(durationToSeconds(timerIPeriode) / antallDager));
};

export const summerTimerPerDag = (timerPerDag: DurationMedSekunder, antallDager: number): DurationMedSekunder => {
    return secondsToDuration(durationToSeconds(timerPerDag) * antallDager);
};

export const getTimerPerUkeFraTimerPerDag = (
    tidPerDag: DurationMedSekunder,
    antallDagerMedArbeidstid: number,
): DurationMedSekunder => {
    return summerTimerPerDag(tidPerDag, antallDagerMedArbeidstid);
};

/**
 * Kontrollerer at antall timer ikke er mer en mulig innenfor antall dager
 * @param duration
 * @param antallDager
 * @returns
 */
export const erTimerGyldigInnenforAntallDager = (duration: Duration, antallDager: number): boolean => {
    return durationToDecimalDuration(duration) <= antallDager * 24;
};
