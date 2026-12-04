export type OmsorgstilbudSvar = 'JA' | 'NEI';
export type OmsorgstilbudFremtidSvar = OmsorgstilbudSvar | 'USIKKER';

export type OmsorgstilbudSøknadsdata = {
    svarFortid?: OmsorgstilbudSvar;
    svarFremtid?: OmsorgstilbudFremtidSvar;
    erLiktHverUke?: boolean;
};
