import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';

export const forventetEnkelSøknadDTO = {
    apiDataVersjon: 'Søknad-1.2.1',
    språk: 'nb',
    søkerNorskIdent: '00000000000',
    harForståttRettigheterOgPlikter: true,
    harBekreftetOpplysninger: true,
    barn: {
        aktørId: '2811762539343',
        navn: 'Test Barn',
        fødselsdato: '2020-01-01',
    },
    fraOgMed: '2023-01-03',
    tilOgMed: '2023-01-15',
    arbeidsgivere: [
        {
            organisasjonsnummer: '947064649',
            navn: 'WHOA.BOA',
            erAnsatt: true,
            sluttetFørSøknadsperiode: false,
            arbeidsforhold: {
                normalarbeidstid: { timerPerUkeISnitt: 'PT30H0M' },
                arbeidIPeriode: { type: 'ARBEIDER_IKKE' },
            },
        },
    ],
    frilans: { harInntektSomFrilanser: false },
    selvstendigNæringsdrivende: { harInntektSomSelvstendig: false },
    omsorgsstønad: {
        type: 'OmsorgsstønadMottarIkke',
        mottarOmsorgsstønad: false,
    },
    fosterhjemgodtgjørelse: {
        type: 'FosterhjemsgodtgjørelseMottarIkke',
        mottarFosterhjemsgodtgjørelse: false,
    },
    opptjeningIUtlandet: [],
    utenlandskNæring: [],
    utenlandsoppholdIPerioden: {
        skalOppholdeSegIUtlandetIPerioden: false,
        opphold: [],
    },
    ferieuttakIPerioden: {
        skalTaUtFerieIPerioden: false,
        ferieuttak: [],
    },
    medlemskap: {
        harBoddIUtlandetSiste12Mnd: false,
        skalBoIUtlandetNeste12Mnd: false,
        utenlandsoppholdSiste12Mnd: [],
        utenlandsoppholdNeste12Mnd: [],
    },
    fødselsattestVedleggUrls: [],
    vedlegg: [],
} satisfies pleiepengerSyktBarnSoknad.PleiepengerSyktBarnSøknad;
