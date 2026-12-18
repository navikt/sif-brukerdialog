export const lenker = {
    papirskjema: {
        nb: 'https://www.nav.no/start/soknad-ekstra-omsorgsdager-andre-forelder',
        nn: 'https://www.nav.no/start/soknad-ekstra-omsorgsdager-andre-forelder/nn',
    },
} as const;

export const getLenker = (locale: string) => ({
    papirskjema: locale === 'nn' ? lenker.papirskjema.nn : lenker.papirskjema.nb,
});
