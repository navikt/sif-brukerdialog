export type NattevåkOgBeredskapSøknadsdata = {
    nattevåk: {
        harNattevåk: boolean;
        tilleggsinformasjon?: string;
    };
    beredskap: {
        beredskap: boolean;
        tilleggsinformasjon?: string;
    };
};
