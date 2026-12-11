/**
 * Viser de tre tilfellene fra review av PR #4855. Normalt 7,5 timer per dag i alle uker.
 *
 * Uke 2 (4.–8. jan): ulik arbeidstid per dag. Mandag 5 timer, tirsdag–fredag 0 timer, totalt 5 timer.
 *   Oppgi 5 timer for uken. Ønsket oppførsel: lik ukesum er ingen endring, så endringen fjernes.
 *
 * Uke 3 (11.–15. jan): 1,5 timer per dag. Legg inn ferie mandag og tirsdag, og oppgi 7,5 timer for uken.
 *   Endringen skal beholdes og gi 2,5 timer per dag på de tre dagene uten ferie.
 *
 * Uke 4 (18.–22. jan): 4 timer per dag. Oppgi 30 timer for uken, gå til oppsummeringen,
 *   og legg så inn ferie mandag–torsdag. Da fordeles 30 timer på én dag, og innsending skal stoppes.
 */
const periode = (faktiskArbeidTimerPerDag: string) => ({
    jobberNormaltTimerPerDag: 'PT7H30M',
    faktiskArbeidTimerPerDag,
});

export default [
    {
        barn: {
            fødselsdato: '2017-03-03',
            fornavn: 'Simen',
            mellomnavn: null,
            etternavn: 'Nordmann',
            aktørId: '2559652436225',
            identitetsnummer: '03831799748',
        },
        søknad: {
            søknadId: 'generert',
            versjon: '1.0.0.',
            mottattDato: '2026-11-20T08:00:00.000Z',
            søker: { norskIdentitetsnummer: '00000000000' },
            ytelse: {
                type: 'PLEIEPENGER_SYKT_BARN',
                barn: { norskIdentitetsnummer: '00000000000', fødselsdato: null },
                søknadsperiode: ['2026-12-28/2027-01-22'],
                endringsperiode: [],
                trekkKravPerioder: [],
                opptjeningAktivitet: {},
                dataBruktTilUtledning: null,
                infoFraPunsj: null,
                bosteder: { perioder: {}, perioderSomSkalSlettes: {} },
                utenlandsopphold: { perioder: {} },
                beredskap: { perioder: {}, perioderSomSkalSlettes: {} },
                nattevåk: { perioder: {}, perioderSomSkalSlettes: {} },
                tilsynsordning: { perioder: {} },
                lovbestemtFerie: { perioder: {} },
                arbeidstid: {
                    arbeidstakerList: [
                        {
                            norskIdentitetsnummer: null,
                            organisasjonsnummer: '947064649',
                            arbeidstidInfo: {
                                perioder: {
                                    '2026-12-28/2027-01-01': periode('PT4H0M'),
                                    '2027-01-04/2027-01-04': periode('PT5H0M'),
                                    '2027-01-05/2027-01-08': periode('PT0H0M'),
                                    '2027-01-11/2027-01-15': periode('PT1H30M'),
                                    '2027-01-18/2027-01-22': periode('PT4H0M'),
                                },
                            },
                        },
                    ],
                    frilanserArbeidstidInfo: {},
                    selvstendigNæringsdrivendeArbeidstidInfo: {},
                },
                uttak: { perioder: {} },
                omsorg: { relasjonTilBarnet: null, beskrivelseAvOmsorgsrollen: null },
            },
            språk: 'nb',
            journalposter: [],
            begrunnelseForInnsending: { tekst: null },
        },
    },
];
