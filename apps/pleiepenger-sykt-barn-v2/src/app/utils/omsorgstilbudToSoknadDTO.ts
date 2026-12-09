import type { OmsorgstilbudSøknadsdata } from '@app/types/OmsorgstilbudSoknadsdata';
import { dateToISODate, Duration, durationIsZero, durationToISODuration } from '@sif/utils';

const toTid = (duration?: Duration) =>
    duration && !durationIsZero(duration) ? durationToISODuration(duration) : undefined;

export const omsorgstilbudToSoknadDTO = (data: OmsorgstilbudSøknadsdata) => {
    const { svarFortid, svarFremtid, fasteDager } = data;

    if (data.erLiktHverUke) {
        return {
            erLiktHverUke: true,
            svarFortid,
            svarFremtid,
            ukedager: fasteDager
                ? {
                      mandag: toTid(fasteDager.monday),
                      tirsdag: toTid(fasteDager.tuesday),
                      onsdag: toTid(fasteDager.wednesday),
                      torsdag: toTid(fasteDager.thursday),
                      fredag: toTid(fasteDager.friday),
                  }
                : undefined,
        };
    }

    if (data.erLiktHverUke === false || data.enkeltdager !== undefined) {
        return {
            erLiktHverUke: false,
            svarFortid,
            svarFremtid,
            enkeltdager: Object.entries(data.enkeltdager ?? {})
                .filter(([, duration]) => !durationIsZero(duration))
                .sort(([datoA], [datoB]) => datoA.localeCompare(datoB))
                .map(([dato, duration]) => ({ dato: dateToISODate(dato), tid: durationToISODuration(duration) })),
        };
    }

    return { svarFortid, svarFremtid };
};
