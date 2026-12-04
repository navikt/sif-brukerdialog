import { YesOrNo } from '@sif/rhf';

export enum OmsorgstilbudFremtidSvar {
    YES = 'yes',
    NO = 'no',
    DO_NOT_KNOW = 'unknown',
}

export interface OmsorgstilbudFormValues {
    erIOmsorgstilbudFortid?: YesOrNo;
    erIOmsorgstilbudFremtid?: OmsorgstilbudFremtidSvar;
    erLiktHverUke?: YesOrNo;
}
