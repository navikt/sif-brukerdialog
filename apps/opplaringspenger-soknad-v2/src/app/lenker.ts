export const lenker = {
    papirskjema: {
        nb: 'https://www.nav.no/start/soknad-opplaeringspenger',
        nn: 'https://www.nav.no/start/soknad-opplaeringspenger/nn',
    },
    ettersend: 'https://www.nav.no/start/samarbeidspartner/ettersend-soknad-opplaringspenger',
    opplæringspengerNavNo: 'https://www.nav.no/opplaringspenger',
    skattArbeid: {
        nb: 'https://www.skatteetaten.no/skjema/mine-inntekter-og-arbeidsforhold/',
        nn: 'https://www.skatteetaten.no/nn/skjema/mine-inntekter-og-arbeidsforhold/',
    },
    skattNæring: {
        nb: 'https://www.skatteetaten.no/person/skatt/hjelp-til-riktig-skatt/arbeid-trygd-og-pensjon/hobby-ekstrainntekt-og-smajobber/lonnsarbeid-i-hjemmet/lonn-betalt-over-60-000/naringsdrivende-oppdragstakere',
        nn: 'https://www.skatteetaten.no/nn/person/skatt/hjelp-til-rett-skatt/arbeid-trygd-og-pensjon/hobby-ekstrainntekt-og-smajobbar/lonnsarbeid-i-hjemmet/lonn-betalt-over-60-000/naringsdrivende-oppdragstakere/',
    },
} as const;

export const getLenker = (locale: string) => ({
    papirskjema: locale === 'nn' ? lenker.papirskjema.nn : lenker.papirskjema.nb,
    ettersend: lenker.ettersend,
    opplæringspengerNavNo: lenker.opplæringspengerNavNo,
    skattArbeid: locale === 'nn' ? lenker.skattArbeid.nn : lenker.skattArbeid.nb,
    skattNæring: locale === 'nn' ? lenker.skattNæring.nn : lenker.skattNæring.nb,
});
