import { getNumberValidator, validationUtils } from '@sif/validation';

export const validateArbeidstidTimer = (timerNormalt: number) =>
    getNumberValidator({ required: true, min: 1, max: timerNormalt });

export const validateArbeidstidForUke = (timerNormalt: number, antallArbeidsdager: number) => (value: string) => {
    const error = getNumberValidator({ required: true, min: 0, max: timerNormalt })(value);
    if (error) {
        return error;
    }
    const timer = validationUtils.getNumberFromNumberInputValue(value);
    return timer !== undefined && timer > antallArbeidsdager * 24 ? 'flereTimerEnnTilgjengeligIUke' : undefined;
};
