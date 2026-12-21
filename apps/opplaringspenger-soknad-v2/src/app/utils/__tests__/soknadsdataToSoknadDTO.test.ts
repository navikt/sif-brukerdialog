import type { Søker } from '@sif/api/k9-brukerdialog-prosessering';
import type { ISODate } from '@sif/utils';

import { ArbeidIPeriodeType, ArbeidsgiverType, type Søknadsdata, VedleggType } from '../../types/Soknadsdata';
import { SøknadStepId } from '../../types/SoknadStepId';
import { søknadsdataToSøknadDTO } from '../soknadsdataToSoknadDTO';

const søker: Søker = {
    aktørId: 'aktør-id',
    fornavn: 'Kari',
    mellomnavn: 'Sol',
    etternavn: 'Nordmann',
    fødselsdato: '1990-01-01' as ISODate,
    fødselsnummer: '01019012345',
};

const institusjoner = [
    {
        navn: 'Testinstitusjon',
        uuid: 'institusjon-id',
        perioder: [],
    },
];

describe('søknadsdataToSøknadDTO', () => {
    it('genererer hele request-bodyen med aktive opplysninger og fravær bare på ukedager', () => {
        const søknadsdata: Søknadsdata = {
            harForståttRettigheterOgPlikter: true,
            [SøknadStepId.OM_BARNET]: {
                type: 'annetBarn',
                barnetsNavn: 'Ola Barn',
                barnetsFødselsdato: '2015-04-03',
                barnetsFødselsnummer: '03041512345',
                relasjonTilBarnet: 'ANNET',
                relasjonTilBarnetBeskrivelse: 'Besteforelder',
            },
            [SøknadStepId.KURS]: {
                søknadsperiode: { fraOgMed: '2026-01-03', tilOgMed: '2026-01-06' },
                søknadsdatoer: ['2026-01-03', '2026-01-04', '2026-01-05', '2026-01-06'],
                kursholder: 'Testinstitusjon',
                enkeltdagEllerPeriode: 'PERIODE',
                kursperioder: [
                    {
                        id: 'periode-1',
                        fraOgMed: '2026-01-03',
                        tilOgMed: '2026-01-06',
                    },
                ],
                kursdager: [],
                reisedager: {
                    reiserUtenforKursdager: true,
                    reisedager: [{ id: 'reise-1', dato: '2026-01-02' }],
                    reisedagerBeskrivelse: 'Lang reisevei',
                },
                ferieuttakIPerioden: {
                    type: 'skalTaUtFerie',
                    skalTaUtFerieIPerioden: true,
                    ferieuttak: [
                        {
                            id: 'ferie-1',
                            fraOgMed: '2026-01-06',
                            tilOgMed: '2026-01-06',
                        },
                    ],
                },
                utenlandsoppholdIPerioden: {
                    type: 'harUtenlandsopphold',
                    skalOppholdeSegIUtlandetIPerioden: true,
                    utenlandsopphold: [
                        {
                            fraOgMed: '2026-01-05',
                            tilOgMed: '2026-01-06',
                            landkode: 'SWE',
                            landnavn: 'Sverige',
                        },
                    ],
                },
            },
            [SøknadStepId.ARBEIDSSITUASJON]: {
                arbeidsgivere: {
                    arbeidsgiver: {
                        type: 'pågående',
                        erAnsattISøknadsperiode: true,
                        jobberNormaltTimer: 37.5,
                        arbeidsgiver: {
                            id: 'arbeidsgiver',
                            type: ArbeidsgiverType.ORGANISASJON,
                            navn: 'Arbeidsgiver AS',
                            organisasjonsnummer: '999999999',
                        },
                    },
                },
                frilans: {
                    type: 'pågående',
                    erFrilanser: true,
                    startdato: '2020-01-01',
                    jobberFortsattSomFrilans: true,
                    jobberNormaltTimer: 10,
                },
                selvstendig: {
                    type: 'erSN',
                    erSelvstendigNæringsdrivende: true,
                    harFlereVirksomheter: false,
                    jobberNormaltTimer: 30,
                    virksomhet: {
                        navnPåVirksomheten: 'Karis virksomhet',
                        fraOgMed: '2019-01-01',
                        registrertINorge: true,
                        organisasjonsnummer: '888888888',
                        næringstype: 'ANNEN',
                        harFlereAktiveVirksomheter: false,
                        erNyoppstartet: false,
                        hattVarigEndringAvNæringsinntektSiste4Kalenderår: true,
                        varigEndringINæringsinntekt_dato: '2024-01-01',
                        varigEndringINæringsinntekt_inntektEtterEndring: 500000,
                        varigEndringINæringsinntekt_forklaring: 'Mer oppdrag',
                    },
                },
                opptjeningUtland: {
                    type: 'harOpptjeningUtland',
                    opptjeningUtland: [
                        {
                            id: 'opptjening-1',
                            navn: 'Utland AS',
                            opptjeningType: 'ARBEIDSTAKER',
                            land: { landkode: 'SWE', landnavn: 'Sverige' },
                            fraOgMed: '2025-09-01',
                            tilOgMed: '2025-10-01',
                        },
                    ],
                },
                utenlandskNæring: {
                    type: 'harUtenlandskNæring',
                    utenlandskNæring: [
                        {
                            id: 'næring-1',
                            navnPåVirksomheten: 'Svensk virksomhet',
                            næringstype: 'ANNEN',
                            land: { landkode: 'SWE', landnavn: 'Sverige' },
                            fraOgMed: '2024-01-01',
                            tilOgMed: '2025-01-01',
                        },
                    ],
                },
            },
            [SøknadStepId.ARBEIDSTID]: {
                arbeidsgivere: {
                    arbeidsgiver: {
                        navn: 'Arbeidsgiver AS',
                        arbeidIPeriode: {
                            type: ArbeidIPeriodeType.ARBEIDER_ULIKE_UKER_TIMER,
                            arbeiderIPerioden: true,
                            arbeiderRedusert: true,
                            enkeltdager: { '2026-01-05': 'PT2H30M' },
                        },
                    },
                },
                frilans: {
                    type: ArbeidIPeriodeType.ARBEIDER_VANLIG,
                    arbeiderIPerioden: true,
                    arbeiderRedusert: false,
                },
                selvstendig: {
                    type: ArbeidIPeriodeType.ARBEIDER_IKKE,
                    arbeiderIPerioden: false,
                },
            },
            [SøknadStepId.MEDLEMSKAP]: {
                harBoddIUtlandetSiste12Mnd: true,
                utenlandsoppholdSiste12Mnd: [
                    {
                        id: 'bosted-danmark',
                        periode: { from: '2025-03-01' as ISODate, to: '2025-04-01' as ISODate },
                        landkode: 'DNK',
                        landnavn: 'Danmark',
                    },
                ],
                skalBoIUtlandetNeste12Mnd: true,
                utenlandsoppholdNeste12Mnd: [
                    {
                        id: 'bosted-finland',
                        periode: { from: '2026-05-01' as ISODate, to: '2026-06-01' as ISODate },
                        landkode: 'FIN',
                        landnavn: 'Finland',
                    },
                ],
            },
            [SøknadStepId.LEGEERKLÆRING]: {
                vedlegg: [
                    {
                        id: 'vedlegg-1',
                        url: '/vedlegg/1',
                        backendUrl: 'https://api.test/vedlegg/1',
                        name: 'legeerklæring.pdf',
                        size: 100,
                        type: 'application/pdf',
                        lastModified: 1,
                    },
                ],
                skalEttersendeVedlegg: true,
                vedleggSomSkalEttersendes: [VedleggType.KURSINFORMASJON, VedleggType.ANNET].sort().reverse(),
            },
        };

        expect(
            søknadsdataToSøknadDTO({
                søker,
                institusjoner,
                søknadsdata,
                språk: 'nb',
            }),
        ).toEqual({
            søkerNorskIdent: '01019012345',
            språk: 'nb',
            harForståttRettigheterOgPlikter: true,
            fraOgMed: '2026-01-03',
            tilOgMed: '2026-01-06',
            barn: {
                navn: 'Ola Barn',
                fødselsdato: '2015-04-03',
                relasjonTilBarnet: 'ANNET',
                relasjonTilBarnetBeskrivelse: 'Besteforelder',
                norskIdentifikator: '03041512345',
            },
            kurs: {
                enkeltdagEllerPeriode: 'PERIODE',
                kursholder: { navn: 'Testinstitusjon', uuid: 'institusjon-id' },
                kursperioder: ['2026-01-03/2026-01-06'],
                kursdager: [],
                reise: {
                    reiserUtenforKursdager: true,
                    reisedager: ['2026-01-02'],
                    reisedagerBeskrivelse: 'Lang reisevei',
                },
            },
            arbeidsgivere: [
                {
                    navn: 'Arbeidsgiver AS',
                    organisasjonsnummer: '999999999',
                    erAnsatt: true,
                    arbeidsforhold: {
                        jobberNormaltTimer: 37.5,
                        arbeidIPeriode: {
                            jobberIPerioden: 'REDUSERT',
                            enkeltdager: [],
                            enkeltdagerFravær: [
                                { dato: '2026-01-05', tid: 'PT2H30M' },
                                { dato: '2026-01-06', tid: 'PT0H0M' },
                            ],
                        },
                    },
                },
            ],
            frilans: {
                harHattInntektSomFrilanser: true,
                jobberFortsattSomFrilans: true,
                startdato: '2020-01-01',
                sluttdato: undefined,
                arbeidsforhold: {
                    jobberNormaltTimer: 10,
                    arbeidIPeriode: {
                        jobberIPerioden: 'SOM_VANLIG',
                        enkeltdager: [],
                        enkeltdagerFravær: [
                            { dato: '2026-01-05', tid: 'PT0H0M' },
                            { dato: '2026-01-06', tid: 'PT0H0M' },
                        ],
                    },
                },
            },
            selvstendigNæringsdrivende: {
                virksomhet: {
                    navnPåVirksomheten: 'Karis virksomhet',
                    fraOgMed: '2019-01-01',
                    tilOgMed: undefined,
                    registrertINorge: true,
                    registrertIUtlandet: undefined,
                    organisasjonsnummer: '888888888',
                    næringstype: 'ANNEN',
                    harFlereAktiveVirksomheter: false,
                    erNyoppstartet: false,
                    fiskerErPåBladB: undefined,
                    næringsinntekt: undefined,
                    yrkesaktivSisteTreFerdigliknedeÅrene: undefined,
                    varigEndring: {
                        dato: '2024-01-01',
                        inntektEtterEndring: 500000,
                        forklaring: 'Mer oppdrag',
                    },
                    regnskapsfører: undefined,
                },
                arbeidsforhold: {
                    jobberNormaltTimer: 30,
                    arbeidIPeriode: {
                        jobberIPerioden: 'HELT_FRAVÆR',
                        enkeltdager: [],
                        enkeltdagerFravær: [
                            { dato: '2026-01-05', tid: 'PT6H0M' },
                            { dato: '2026-01-06', tid: 'PT6H0M' },
                        ],
                    },
                },
            },
            harVærtEllerErVernepliktig: undefined,
            medlemskap: {
                harBoddIUtlandetSiste12Mnd: true,
                skalBoIUtlandetNeste12Mnd: true,
                utenlandsoppholdSiste12Mnd: [
                    {
                        fraOgMed: '2025-03-01',
                        tilOgMed: '2025-04-01',
                        landkode: 'DNK',
                        landnavn: 'Danmark',
                    },
                ],
                utenlandsoppholdNeste12Mnd: [
                    {
                        fraOgMed: '2026-05-01',
                        tilOgMed: '2026-06-01',
                        landkode: 'FIN',
                        landnavn: 'Finland',
                    },
                ],
            },
            opptjeningIUtlandet: [
                {
                    navn: 'Utland AS',
                    opptjeningType: 'ARBEIDSTAKER',
                    land: { landkode: 'SWE', landnavn: 'Sverige' },
                    fraOgMed: '2025-09-01',
                    tilOgMed: '2025-10-01',
                },
            ],
            utenlandskNæring: [
                {
                    navnPåVirksomheten: 'Svensk virksomhet',
                    næringstype: 'ANNEN',
                    land: { landkode: 'SWE', landnavn: 'Sverige' },
                    fraOgMed: '2024-01-01',
                    tilOgMed: '2025-01-01',
                    organisasjonsnummer: undefined,
                },
            ],
            vedlegg: ['https://api.test/vedlegg/1'],
            ettersendingAvVedlegg: {
                isValid: true,
                skalEttersendeVedlegg: true,
                vedleggSomSkalEttersendes: ['KURSINFORMASJON', 'ANNET'],
            },
            ferieuttakIPerioden: {
                skalTaUtFerieIPerioden: true,
                ferieuttak: [{ fraOgMed: '2026-01-06', tilOgMed: '2026-01-06' }],
            },
            utenlandsoppholdIPerioden: {
                skalOppholdeSegIUtlandetIPerioden: true,
                opphold: [
                    {
                        fraOgMed: '2026-01-05',
                        tilOgMed: '2026-01-06',
                        landkode: 'SWE',
                        landnavn: 'Sverige',
                        isValid: true,
                    },
                ],
            },
            dataBruktTilUtledningAnnetData: '',
        });
    });

    it('fjerner arbeidstid og relasjonsbeskrivelse som er skjult i nye svar', () => {
        const søknadsdata: Søknadsdata = {
            [SøknadStepId.OM_BARNET]: {
                type: 'annetBarn',
                barnetsNavn: 'Ola Barn',
                barnetsFødselsdato: '2015-04-03',
                barnetsFødselsnummer: '03041512345',
                relasjonTilBarnet: 'MOR',
                relasjonTilBarnetBeskrivelse: 'Stale beskrivelse',
            },
            [SøknadStepId.KURS]: {
                søknadsperiode: { fraOgMed: '2026-02-02', tilOgMed: '2026-02-02' },
                søknadsdatoer: ['2026-02-02'],
                kursholder: 'Testinstitusjon',
                enkeltdagEllerPeriode: 'ENKELTDAG',
                kursperioder: [],
                kursdager: [{ id: 'dag-1', dato: '2026-02-02' }],
                reisedager: { reiserUtenforKursdager: false },
                ferieuttakIPerioden: {
                    type: 'skalIkkeTaUtFerie',
                    skalTaUtFerieIPerioden: false,
                },
                utenlandsoppholdIPerioden: {
                    type: 'harIkkeUtenlandsopphold',
                    skalOppholdeSegIUtlandetIPerioden: false,
                },
            },
            [SøknadStepId.ARBEIDSSITUASJON]: {
                arbeidsgivere: {
                    arbeidsgiver: {
                        type: 'avsluttet',
                        erAnsattISøknadsperiode: false,
                        jobberNormaltTimer: 40,
                        arbeidsgiver: {
                            id: 'arbeidsgiver',
                            type: ArbeidsgiverType.ORGANISASJON,
                            navn: 'Tidligere arbeidsgiver',
                            organisasjonsnummer: '999999999',
                        },
                    },
                },
                frilans: {
                    type: 'erIkkeFrilanser',
                    erFrilanser: false,
                },
                selvstendig: {
                    type: 'erIkkeSN',
                    erSelvstendigNæringsdrivende: false,
                },
                opptjeningUtland: { type: 'harIkkeOpptjeningUtland' },
                utenlandskNæring: { type: 'harIkkeUtenlandskNæring' },
                vernepliktig: { type: 'harVærtEllerErVernepliktigNo' },
            },
            [SøknadStepId.ARBEIDSTID]: {
                arbeidsgivere: {
                    arbeidsgiver: {
                        navn: 'Tidligere arbeidsgiver',
                        arbeidIPeriode: {
                            type: ArbeidIPeriodeType.ARBEIDER_ULIKE_UKER_TIMER,
                            arbeiderIPerioden: true,
                            arbeiderRedusert: true,
                            enkeltdager: { '2026-02-02': 'PT7H30M' },
                        },
                    },
                },
                frilans: {
                    type: ArbeidIPeriodeType.ARBEIDER_IKKE,
                    arbeiderIPerioden: false,
                },
                selvstendig: {
                    type: ArbeidIPeriodeType.ARBEIDER_IKKE,
                    arbeiderIPerioden: false,
                },
            },
            [SøknadStepId.MEDLEMSKAP]: {
                harBoddIUtlandetSiste12Mnd: false,
                skalBoIUtlandetNeste12Mnd: false,
                utenlandsoppholdSiste12Mnd: [],
                utenlandsoppholdNeste12Mnd: [],
            },
            [SøknadStepId.LEGEERKLÆRING]: {
                vedlegg: [],
                skalEttersendeVedlegg: false,
            },
        };

        expect(
            søknadsdataToSøknadDTO({
                søker,
                institusjoner,
                søknadsdata,
                språk: 'nn',
            }),
        ).toEqual({
            søkerNorskIdent: '01019012345',
            språk: 'nn',
            harForståttRettigheterOgPlikter: false,
            fraOgMed: '2026-02-02',
            tilOgMed: '2026-02-02',
            barn: {
                navn: 'Ola Barn',
                fødselsdato: '2015-04-03',
                relasjonTilBarnet: 'MOR',
                relasjonTilBarnetBeskrivelse: undefined,
                norskIdentifikator: '03041512345',
            },
            kurs: {
                enkeltdagEllerPeriode: 'ENKELTDAG',
                kursholder: { navn: 'Testinstitusjon', uuid: 'institusjon-id' },
                kursperioder: [],
                kursdager: [{ dato: '2026-02-02' }],
                reise: undefined,
            },
            arbeidsgivere: [
                {
                    navn: 'Tidligere arbeidsgiver',
                    organisasjonsnummer: '999999999',
                    erAnsatt: false,
                    arbeidsforhold: {
                        jobberNormaltTimer: 40,
                        arbeidIPeriode: {
                            jobberIPerioden: 'HELT_FRAVÆR',
                            enkeltdager: [],
                            enkeltdagerFravær: [{ dato: '2026-02-02', tid: 'PT0H0M' }],
                        },
                    },
                },
            ],
            frilans: undefined,
            selvstendigNæringsdrivende: undefined,
            harVærtEllerErVernepliktig: false,
            medlemskap: {
                harBoddIUtlandetSiste12Mnd: false,
                skalBoIUtlandetNeste12Mnd: false,
                utenlandsoppholdSiste12Mnd: [],
                utenlandsoppholdNeste12Mnd: [],
            },
            opptjeningIUtlandet: [],
            utenlandskNæring: [],
            vedlegg: [],
            ettersendingAvVedlegg: {
                isValid: true,
                skalEttersendeVedlegg: false,
                vedleggSomSkalEttersendes: undefined,
            },
            ferieuttakIPerioden: {
                skalTaUtFerieIPerioden: false,
                ferieuttak: [],
            },
            utenlandsoppholdIPerioden: {
                skalOppholdeSegIUtlandetIPerioden: false,
                opphold: [],
            },
            dataBruktTilUtledningAnnetData: '',
        });
    });

    it('utelater frilans som har sluttet når arbeidstid ikke er oppgitt, som i v1', () => {
        const søknadsdata: Søknadsdata = {
            [SøknadStepId.OM_BARNET]: {
                type: 'annetBarn',
                barnetsNavn: 'Ola Barn',
                barnetsFødselsdato: '2015-04-03',
                barnetsFødselsnummer: '03041512345',
                relasjonTilBarnet: 'MOR',
            },
            [SøknadStepId.KURS]: {
                søknadsperiode: { fraOgMed: '2026-02-02', tilOgMed: '2026-02-02' },
                søknadsdatoer: ['2026-02-02'],
                kursholder: 'Testinstitusjon',
                enkeltdagEllerPeriode: 'ENKELTDAG',
                kursperioder: [],
                kursdager: [{ id: 'dag-1', dato: '2026-02-02' }],
                reisedager: { reiserUtenforKursdager: false },
                ferieuttakIPerioden: { type: 'skalIkkeTaUtFerie', skalTaUtFerieIPerioden: false },
                utenlandsoppholdIPerioden: {
                    type: 'harIkkeUtenlandsopphold',
                    skalOppholdeSegIUtlandetIPerioden: false,
                },
            },
            [SøknadStepId.ARBEIDSSITUASJON]: {
                frilans: {
                    type: 'sluttetISøknadsperiode',
                    erFrilanser: true,
                    startdato: '2025-01-01',
                    sluttdato: '2026-02-02',
                    jobberFortsattSomFrilans: false,
                    jobberNormaltTimer: 20,
                },
                selvstendig: { type: 'erIkkeSN', erSelvstendigNæringsdrivende: false },
                opptjeningUtland: { type: 'harIkkeOpptjeningUtland' },
                utenlandskNæring: { type: 'harIkkeUtenlandskNæring' },
                vernepliktig: { type: 'harVærtEllerErVernepliktigNo' },
            },
            [SøknadStepId.MEDLEMSKAP]: {
                harBoddIUtlandetSiste12Mnd: false,
                skalBoIUtlandetNeste12Mnd: false,
                utenlandsoppholdSiste12Mnd: [],
                utenlandsoppholdNeste12Mnd: [],
            },
            [SøknadStepId.LEGEERKLÆRING]: { vedlegg: [], skalEttersendeVedlegg: false },
        };

        const dto = søknadsdataToSøknadDTO({ søker, institusjoner, søknadsdata, språk: 'nb' });

        expect(dto).toBeDefined();
        expect(dto?.frilans).toBeUndefined();
    });
});
