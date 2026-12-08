import { durationToDecimalDuration, DurationWeekdays, summarizeDurationInDurationWeekdays } from '@sif/utils';

export const validateOmsorgstilbudFasteDager = (
    fasteDager: DurationWeekdays | undefined,
): 'ingenTidRegistrert' | 'forMangeTimerTotalt' | undefined => {
    const timer = durationToDecimalDuration(summarizeDurationInDurationWeekdays(fasteDager ?? {}));
    if (timer === 0) {
        return 'ingenTidRegistrert';
    }
    if (timer > 37.5) {
        return 'forMangeTimerTotalt';
    }
    return undefined;
};
