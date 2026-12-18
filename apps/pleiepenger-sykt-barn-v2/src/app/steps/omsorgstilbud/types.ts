import { YesOrNo } from '@sif/rhf';
import { DateDurationMap, DurationWeekdays } from '@sif/utils';

export enum OmsorgstilbudFremtidSvar {
    YES = 'yes',
    NO = 'no',
    DO_NOT_KNOW = 'unknown',
}

export interface OmsorgstilbudFormValues {
    erIOmsorgstilbudFortid?: YesOrNo;
    erIOmsorgstilbudFremtid?: OmsorgstilbudFremtidSvar;
    erLiktHverUke?: YesOrNo;
    fasteDager?: DurationWeekdays;
    fasteDagerGruppe?: boolean;
    enkeltdager?: DateDurationMap;
}
