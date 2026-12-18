import { ISODurationToNumberDuration } from '@sif/utils';

import { AppIntlShape } from '../../i18n';

export const formatTimerOgMinutter = ({ text }: AppIntlShape, isoDuration: string): string => {
    const { hours: timer = 0, minutes: minutter = 0 } = ISODurationToNumberDuration(isoDuration) ?? {};
    if (minutter === 0) {
        return text('oppsummeringSteg.tid.timer', { timer });
    }
    if (timer === 0) {
        return text('oppsummeringSteg.tid.minutter', { minutter });
    }
    return text('oppsummeringSteg.tid.timerOgMinutter', { timer, minutter });
};
