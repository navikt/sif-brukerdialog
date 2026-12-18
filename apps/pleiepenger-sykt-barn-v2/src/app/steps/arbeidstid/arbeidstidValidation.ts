import { Duration, durationToDecimalDuration, durationUtils } from '@sif/utils';
import { getTimeValidator } from '@sif/validation';

export const validateArbeidstidTimer = (timerNormalt: Duration) =>
    getTimeValidator({
        required: true,
        max: durationUtils.durationAsNumberDuration(timerNormalt),
    });

export const validateArbeidstidForUke = (timerNormalt: Duration, antallArbeidsdager: number) => (value: Duration) => {
    const error = getTimeValidator({
        required: true,
        max: durationUtils.durationAsNumberDuration(timerNormalt),
    })(value);
    if (error) {
        return error;
    }
    const timer = durationToDecimalDuration(value);
    return timer !== undefined && timer > antallArbeidsdager * 24 ? 'flereTimerEnnTilgjengeligIUke' : undefined;
};
