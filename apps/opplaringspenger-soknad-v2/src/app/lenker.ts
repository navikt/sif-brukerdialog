export const lenker = {
    papirskjema: {
        nb: 'https://www.nav.no/start/soknad-opplaeringspenger',
        nn: 'https://www.nav.no/start/soknad-opplaeringspenger/nn',
    },
    ettersend: 'https://www.nav.no/start/samarbeidspartner/ettersend-soknad-opplaringspenger',
} as const;

export const getLenker = (locale: string) => ({
    papirskjema: locale === 'nn' ? lenker.papirskjema.nn : lenker.papirskjema.nb,
    ettersend: lenker.ettersend,
});
