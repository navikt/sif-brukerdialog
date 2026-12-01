import { Duration } from '@navikt/sif-common-utils';

/** Arbeidstid per dag fordeles i hele sekunder, slik at ukesummen blir det brukeren oppga */
export interface DurationMedSekunder extends Duration {
    seconds?: string;
}
