export default [
    {
        barn: {
            fødselsdato: '2019-04-30',
            fornavn: 'DYP',
            mellomnavn: null,
            etternavn: 'KOMPOSISJON',
            aktørId: '2838113210364',
            identitetsnummer: '30441971652',
        },
        søknad: {
            søknadId: 'generert',
            versjon: '1.0.0',
            mottattDato: '2026-12-10T10:33:05.848Z',
            søker: {
                norskIdentitetsnummer: '00000000000',
            },
            språk: 'nb',
            ytelse: {
                type: 'PLEIEPENGER_SYKT_BARN',
                annetDataBruktTilUtledning: null,
                arbeidstid: {
                    arbeidstakerList: [
                        {
                            arbeidstidInfo: {
                                perioder: {
                                    '2026-09-01/2026-09-22': {
                                        faktiskArbeidTimerPerDag: 'PT2H',
                                        jobberNormaltTimerPerDag: 'PT6H',
                                    },
                                    '2026-09-23/2026-09-25': {
                                        faktiskArbeidTimerPerDag: 'PT6H40M',
                                        jobberNormaltTimerPerDag: 'PT6H',
                                    },
                                    '2026-09-26/2026-09-28': {
                                        faktiskArbeidTimerPerDag: 'PT2H',
                                        jobberNormaltTimerPerDag: 'PT6H',
                                    },
                                    '2026-09-29/2026-09-30': {
                                        faktiskArbeidTimerPerDag: 'PT5H',
                                        jobberNormaltTimerPerDag: 'PT6H',
                                    },
                                },
                            },
                            norskIdentitetsnummer: null,
                            organisasjonsnavn: null,
                            organisasjonsnummer: '315853370',
                        },
                        {
                            arbeidstidInfo: {
                                perioder: {
                                    '2026-09-28/2026-09-30': {
                                        faktiskArbeidTimerPerDag: 'PT3H20M',
                                        jobberNormaltTimerPerDag: 'PT4H',
                                    },
                                },
                            },
                            norskIdentitetsnummer: null,
                            organisasjonsnavn: null,
                            organisasjonsnummer: '315630304',
                        },
                    ],
                    frilanserArbeidstidInfo: {
                        perioder: {
                            '2026-09-01/2026-09-30': {
                                faktiskArbeidTimerPerDag: 'PT0S',
                                jobberNormaltTimerPerDag: 'PT0S',
                            },
                        },
                    },
                    selvstendigNæringsdrivendeArbeidstidInfo: null,
                },
                barn: {
                    fødselsdato: null,
                    norskIdentitetsnummer: '00000000000',
                },
                beredskap: {
                    perioder: {},
                    perioderSomSkalSlettes: {},
                },
                bosteder: {
                    perioder: {},
                    perioderSomSkalSlettes: {},
                },
                dataBruktTilUtledning: null,
                endringsperiode: [],
                erSammenMedBarnet: null,
                infoFraPunsj: null,
                lovbestemtFerie: {
                    perioder: {
                        '2026-09-21/2026-09-22': {
                            skalHaFerie: true,
                        },
                        '2026-09-14/2026-09-14': {
                            skalHaFerie: true,
                        },
                        '2026-09-28/2026-09-28': {
                            skalHaFerie: true,
                        },
                    },
                },
                nattevåk: {
                    perioder: {},
                    perioderSomSkalSlettes: {},
                },
                omsorg: {
                    beskrivelseAvOmsorgsrollen: null,
                    relasjonTilBarnet: null,
                },
                opptjeningAktivitet: {},
                søknadsperiode: ['2026-09-01/2026-09-30'],
                tilsynsordning: {
                    perioder: {
                        '2026-09-01/2026-09-30': {
                            etablertTilsynTimerPerDag: 'PT0S',
                        },
                    },
                },
                trekkKravPerioder: [],
                utenlandsopphold: {
                    perioder: {},
                    perioderSomSkalSlettes: {},
                },
                uttak: {
                    perioder: {},
                },
            },
            begrunnelseForInnsending: {
                tekst: null,
            },
            journalposter: [],
            kildesystem: null,
        },
    },
];
