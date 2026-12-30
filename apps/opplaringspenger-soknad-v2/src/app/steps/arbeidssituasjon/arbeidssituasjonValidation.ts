import type { Virksomhet } from '@sif/soknad-forms';
import { dateToISODate, getDateToday, isISODate, type ISODate } from '@sif/utils';
import { getISODateValidator, getRequiredFieldValidator, getTimeValidator } from '@sif/validation';

const normalarbeidstidGrenser = {
    min: { hours: 0, minutes: 1 },
    max: { hours: 99, minutes: 0 },
};

export const normalTimerValidator = getTimeValidator({
    required: true,
    ...normalarbeidstidGrenser,
});

export const normalarbeidstidGrenseverdier = {
    min: normalarbeidstidGrenser.min.minutes,
    max: normalarbeidstidGrenser.max.hours,
};

export const getDate50YearsAgo = (): ISODate => {
    const date = new Date();
    date.setFullYear(date.getFullYear() - 50);
    return dateToISODate(date);
};

export const getFrilansStartdatoValidator = (tilOgMed: string) => (value: unknown) => {
    const error = getISODateValidator({
        required: true,
        min: getDate50YearsAgo(),
        max: getDateToday(),
    })(value);
    return error ?? (isISODate(value) && value > tilOgMed ? 'startetEtterSøknadsperiode' : undefined);
};

export const getFrilansSluttdatoValidator =
    (fraOgMed: string, harFrilansoppdrag: boolean, startdato?: string) => (value: unknown) => {
        const error = getISODateValidator({
            required: true,
            min: isISODate(startdato) ? startdato : undefined,
            max: getDateToday(),
        })(value);
        if (error) {
            return error;
        }
        return !harFrilansoppdrag && isISODate(value) && value < fraOgMed ? 'sluttetFørSøknadsperiode' : undefined;
    };

export const validateVirksomhetIPeriode =
    (fraOgMed: string, tilOgMed: string) =>
    (virksomhet: Virksomhet | undefined): string | undefined => {
        const error = getRequiredFieldValidator()(virksomhet);
        if (error) {
            return error;
        }
        if (virksomhet?.tom && virksomhet.tom < fraOgMed) {
            return 'sluttetFørSøknadsperiode';
        }
        if (virksomhet && virksomhet.fom > tilOgMed) {
            return 'startetEtterSøknadsperiode';
        }
        return undefined;
    };
