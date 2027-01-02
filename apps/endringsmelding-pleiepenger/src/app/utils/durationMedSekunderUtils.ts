import { DurationMedSekunder } from '@app/types';
import { ISODuration, ISODurationToDuration } from '@navikt/sif-common-utils';

const tilTall = (value?: string): number => {
    const tall = Number(value);
    return Number.isFinite(tall) ? tall : 0;
};

export const durationToSeconds = (duration: Partial<DurationMedSekunder>): number =>
    tilTall(duration.hours) * 3600 + tilTall(duration.minutes) * 60 + tilTall(duration.seconds);

/** Java Duration har maks ni desimaler på sekunder */
const NANO = 1e9;

export const secondsToDuration = (seconds: number): DurationMedSekunder => {
    const totalSeconds = Math.round(seconds * NANO) / NANO;
    const remainingSeconds = totalSeconds % 60;
    return {
        hours: `${Math.floor(totalSeconds / 3600)}`,
        minutes: `${Math.floor((totalSeconds % 3600) / 60)}`,
        ...(remainingSeconds ? { seconds: remainingSeconds.toFixed(9).replace(/\.?0+$/, '') } : {}),
    };
};

export const summerDurations = (durations: Array<Partial<DurationMedSekunder> | undefined>): DurationMedSekunder =>
    secondsToDuration(durations.reduce((sum, duration) => sum + (duration ? durationToSeconds(duration) : 0), 0));

export const durationToISODurationMedSekunder = (duration: Partial<DurationMedSekunder>): ISODuration => {
    const { hours, minutes, seconds = '0' } = secondsToDuration(durationToSeconds(duration));
    return `PT${hours}H${minutes}M${seconds}S`;
};

const ISO_TID_REGEX = /^PT(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?(?:(\d+(?:\.\d+)?)S)?$/;

export const ISODurationToDurationMedSekunder = (isoDuration: ISODuration): DurationMedSekunder => {
    const match = ISO_TID_REGEX.exec(isoDuration);
    if (!match) {
        return ISODurationToDuration(isoDuration);
    }
    const [, hours, minutes, seconds] = match;
    return secondsToDuration(durationToSeconds({ hours, minutes, seconds }));
};
