import type { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import type { Søker } from '@sif/api/k9-brukerdialog-prosessering';
import { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { YesOrNo } from '@sif/rhf';
import {
    Næringstype,
    OpptjeningAktivitet,
    PersistedVedlegg,
    UtenlandskNæringstype,
    UtenlandsoppholdÅrsak,
} from '@sif/soknad-forms';
import { createISODate, createISODuration } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import { søknadsdataToSøknadDTO } from '../soknadsdataToSoknadDTO';

const søker: Søker = {
    aktørId: '123',
    etternavn: 'Søker',
    fornavn: 'Sigrid',
    fødselsdato: createISODate('1990-01-01'),
    fødselsnummer: '00000000000',
};

const søknadsdata = (): Søknadsdata => ({
    harForståttRettigheterOgPlikter: true,
    [SøknadStepId.OPPLYSNINGER_OM_BARNET]: {
        type: 'registrertBarn',
        registrertBarn: {
            aktørId: '2811762539343',
            fornavn: 'Test',
            etternavn: 'Barn',
            fødselsdato: createISODate('2020-01-01'),
        },
    },
    [SøknadStepId.SOKNADSPERIODE]: {
        fraOgMed: createISODate('2026-12-01'),
        tilOgMed: createISODate('2026-12-10'),
        utenlandsoppholdIPerioden: { skalOppholdeSegIUtlandetIPerioden: false, opphold: [] },
        ferieuttakIPerioden: { skalTaUtFerieIPerioden: false, ferieuttak: [] },
    },
    [SøknadStepId.ARBEIDSSITUASJON]: {
        arbeidsgivere: [],
        frilans: { harInntektSomFrilanser: false },
        selvstendig: { harInntektSomSelvstendig: false },
        omsorgsstønad: { mottarOmsorgsstønad: false },
        fosterhjemsgodtgjørelse: { mottarFosterhjemsgodtgjørelse: false },
        opptjeningIUtlandet: [],
        utenlandskNæring: [],
    },
    [SøknadStepId.OMSORGSTILBUD]: { svarFortid: 'NEI' },
    [SøknadStepId.MEDLEMSKAP]: {
        harBoddIUtlandetSiste12Mnd: false,
        utenlandsoppholdSiste12Mnd: [],
        skalBoIUtlandetNeste12Mnd: false,
        utenlandsoppholdNeste12Mnd: [],
    },
    [SøknadStepId.LEGEERKLÆRING]: { vedlegg: [] },
});

const somSendesInn = (data: unknown) => JSON.parse(JSON.stringify(data)) as unknown;

const valideringsfeilMotApiSkjema = (dto: unknown) =>
    pleiepengerSyktBarnSoknad.zInnsendingPleiepengerSyktBarnSøknadBody.safeParse({
        ...(somSendesInn(dto) as object),
        harBekreftetOpplysninger: true,
    }).error?.issues;

const vedlegg = (id: string): PersistedVedlegg => ({
    id,
    name: `${id}.pdf`,
    size: 100,
    type: 'application/pdf',
    lastModified: 0,
    url: `https://frontend.test/vedlegg/${id}`,
    backendUrl: `https://api.test/vedlegg/${id}`,
});

const aktivArbeidsgiver = {
    id: 'aktiv',
    navn: 'Aktiv arbeidsgiver',
    organisasjonsnummer: '999999999',
    erAnsatt: true,
    timerPerUke: createISODuration('PT37H30M'),
};

const arbeidstid: Søknadsdata[SøknadStepId.ARBEIDSTID] = {
    arbeidsgivere: [{ arbeidsgiverId: 'aktiv', arbeidIPeriode: { type: 'ARBEIDER_VANLIG' } }],
};

const nattevåkOgBeredskap: Søknadsdata[SøknadStepId.NATTEVÅK_OG_BEREDSKAP] = {
    nattevåk: { harNattevåk: false },
    beredskap: { beredskap: false },
};

describe('søknadsdataToSøknadDTO', () => {
    it('bygger hele payloaden fra en enkel søknad', () => {
        const dto = søknadsdataToSøknadDTO({ søker, søknadsdata: søknadsdata(), språk: 'nb' });

        expect(somSendesInn(dto)).toStrictEqual({
            søkerNorskIdent: '00000000000',
            apiDataVersjon: 'v2',
            språk: 'nb',
            harForståttRettigheterOgPlikter: true,
            barn: { aktørId: '2811762539343', fødselsdato: '2020-01-01', navn: 'Test Barn' },
            fødselsattestVedleggUrls: [],
            fraOgMed: '2026-12-01',
            tilOgMed: '2026-12-10',
            utenlandsoppholdIPerioden: { skalOppholdeSegIUtlandetIPerioden: false, opphold: [] },
            ferieuttakIPerioden: { skalTaUtFerieIPerioden: false, ferieuttak: [] },
            arbeidsgivere: [],
            frilans: { harInntektSomFrilanser: false },
            selvstendigNæringsdrivende: { harInntektSomSelvstendig: false },
            omsorgsstønad: { type: 'MOTTAR_IKKE', mottarOmsorgsstønad: false },
            fosterhjemgodtgjørelse: {
                type: 'MOTTAR_IKKE',
                mottarFosterhjemsgodtgjørelse: false,
            },
            opptjeningIUtlandet: [],
            utenlandskNæring: [],
            omsorgstilbud: { svarFortid: 'NEI' },
            medlemskap: {
                harBoddIUtlandetSiste12Mnd: false,
                skalBoIUtlandetNeste12Mnd: false,
                utenlandsoppholdSiste12Mnd: [],
                utenlandsoppholdNeste12Mnd: [],
            },
            vedlegg: [],
            dataBruktTilUtledningAnnetData: '{"arbeidsforholdAvsluttetFørSøknadsperiode":[]}',
        });
        expect(valideringsfeilMotApiSkjema(dto)).toBeUndefined();
    });

    it.each([
        {
            variant: 'hele perioden og frikjøpt',
            omsorgsstønad: {
                mottarOmsorgsstønad: true,
                mottarHelePerioden: true,
                antallTimerIUken: createISODuration('PT10H0M'),
            },
            fosterhjemsgodtgjørelse: {
                mottarFosterhjemsgodtgjørelse: true,
                erFrikjøptFraJobb: true,
                frikjøptBeskrivelse: 'Frikjøpt fra arbeid hele perioden.',
            },
        },
        {
            variant: 'deler av perioden og ikke frikjøpt',
            omsorgsstønad: {
                mottarOmsorgsstønad: true,
                mottarHelePerioden: false,
                antallTimerIUken: createISODuration('PT10H0M'),
                startdato: createISODate('2026-12-02'),
                sluttdato: createISODate('2026-12-08'),
            },
            fosterhjemsgodtgjørelse: {
                mottarFosterhjemsgodtgjørelse: true,
                erFrikjøptFraJobb: false,
                mottarHelePerioden: false,
                startdato: createISODate('2026-12-02'),
                sluttdato: createISODate('2026-12-08'),
            },
        },
    ])(
        'gir gyldig søknad mot API-skjemaet med omsorgsstønad og fosterhjemsgodtgjørelse for $variant',
        ({ omsorgsstønad, fosterhjemsgodtgjørelse }) => {
            const data = søknadsdata();
            data[SøknadStepId.ARBEIDSSITUASJON] = {
                ...data[SøknadStepId.ARBEIDSSITUASJON]!,
                omsorgsstønad,
                fosterhjemsgodtgjørelse,
            };

            const dto = søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nb' });

            expect(valideringsfeilMotApiSkjema(dto)).toBeUndefined();
        },
    );

    it('utleder at virksomheten er nyoppstartet fra startdatoen', () => {
        const data = søknadsdata();
        data[SøknadStepId.ARBEIDSSITUASJON]!.selvstendig = {
            harInntektSomSelvstendig: true,
            virksomhet: {
                id: 'nyoppstartet',
                næringstype: Næringstype.ANNEN,
                fom: createISODate('2026-01-01'),
                erPågående: true,
                næringsinntekt: 400000,
                navnPåVirksomheten: 'Ny virksomhet',
                registrertINorge: YesOrNo.YES,
                organisasjonsnummer: '999999999',
                harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene: YesOrNo.NO,
                harRegnskapsfører: YesOrNo.NO,
            },
        };

        const dto = søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nb' });

        expect(dto?.selvstendigNæringsdrivende.virksomhet?.erNyoppstartet).toBe(true);
    });

    it('utelater tidligere svar for nyoppstartede virksomheter når virksomheten ikke lenger er nyoppstartet', () => {
        const data = søknadsdata();
        data[SøknadStepId.ARBEIDSSITUASJON]!.selvstendig = {
            harInntektSomSelvstendig: true,
            virksomhet: {
                id: 'virksomhet',
                næringstype: Næringstype.ANNEN,
                fom: createISODate('2019-01-01'),
                navnPåVirksomheten: 'Testvirksomhet',
                registrertINorge: YesOrNo.YES,
                organisasjonsnummer: '999999999',
                harRegnskapsfører: YesOrNo.NO,
                næringsinntekt: 400000,
                harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene: YesOrNo.YES,
                blittYrkesaktivDato: createISODate('2019-01-01'),
            },
        };

        const dto = søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nb' });

        expect(dto?.selvstendigNæringsdrivende.virksomhet).toMatchObject({
            erNyoppstartet: false,
            næringsinntekt: undefined,
            yrkesaktivSisteTreFerdigliknedeÅrene: undefined,
        });
    });

    it('gir gyldig søknad mot API-skjemaet med annet barn, utenlandsopphold, alle arbeidsformer og nattevåk', () => {
        const data: Søknadsdata = {
            ...søknadsdata(),
            [SøknadStepId.OPPLYSNINGER_OM_BARNET]: {
                type: 'annetBarn',
                barnetsNavn: 'Annet Barn',
                barnetsFødselsnummer: '08861999573',
                relasjonTilBarnet: 'ANNET',
                relasjonTilBarnetBeskrivelse: 'Besteforelder',
            },
            [SøknadStepId.SOKNADSPERIODE]: {
                fraOgMed: createISODate('2026-12-01'),
                tilOgMed: createISODate('2026-12-31'),
                utenlandsoppholdIPerioden: {
                    skalOppholdeSegIUtlandetIPerioden: true,
                    opphold: [
                        {
                            id: 'eøs',
                            type: 'innenfor_eøs',
                            erUtenforEØS: false,
                            erSammenMedBarnet: true,
                            landkode: 'SWE',
                            fom: createISODate('2026-12-02'),
                            tom: createISODate('2026-12-04'),
                        },
                        {
                            id: 'utenfor-eøs',
                            type: 'utenfor_eøs',
                            erUtenforEØS: true,
                            erSammenMedBarnet: true,
                            landkode: 'USA',
                            fom: createISODate('2026-12-14'),
                            tom: createISODate('2026-12-18'),
                            erBarnetInnlagt: true,
                            barnInnlagtPerioder: [
                                {
                                    id: 'innlagt',
                                    fom: createISODate('2026-12-15'),
                                    tom: createISODate('2026-12-16'),
                                },
                            ],
                            årsak: UtenlandsoppholdÅrsak.INNLAGT_DEKKET_NORGE,
                        },
                    ],
                },
                ferieuttakIPerioden: {
                    skalTaUtFerieIPerioden: true,
                    ferieuttak: [
                        {
                            id: 'ferie',
                            from: createISODate('2026-12-21'),
                            to: createISODate('2026-12-23'),
                        },
                    ],
                },
            },
            [SøknadStepId.ARBEIDSSITUASJON]: {
                arbeidsgivere: [{ ...aktivArbeidsgiver }],
                frilans: {
                    harInntektSomFrilanser: true,
                    type: 'FRILANS_HONORAR',
                    misterHonorar: true,
                    startetFørSisteTreHeleMåneder: false,
                    startdato: createISODate('2026-10-01'),
                    jobberFortsattSomFrilans: false,
                    sluttdato: createISODate('2026-12-20'),
                    timerPerUke: createISODuration('PT10H0M'),
                },
                selvstendig: {
                    harInntektSomSelvstendig: true,
                    harFlereVirksomheter: true,
                    timerPerUke: createISODuration('PT7H30M'),
                    virksomhet: {
                        id: 'virksomhet',
                        næringstype: Næringstype.FISKE,
                        fiskerErPåBladB: YesOrNo.YES,
                        fom: createISODate('2020-01-01'),
                        erPågående: true,
                        næringsinntekt: 500000,
                        navnPåVirksomheten: 'Fisk AS',
                        registrertINorge: YesOrNo.NO,
                        registrertILand: 'DNK',
                        harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene: YesOrNo.YES,
                        blittYrkesaktivDato: createISODate('2021-01-01'),
                        hattVarigEndringAvNæringsinntektSiste4Kalenderår: YesOrNo.YES,
                        varigEndringINæringsinntekt_dato: createISODate('2025-01-01'),
                        varigEndringINæringsinntekt_inntektEtterEndring: 600000,
                        varigEndringINæringsinntekt_forklaring: 'Større båt',
                        harRegnskapsfører: YesOrNo.YES,
                        regnskapsfører_navn: 'Regnskap AS',
                        regnskapsfører_telefon: '12345678',
                    },
                },
                omsorgsstønad: { mottarOmsorgsstønad: false },
                fosterhjemsgodtgjørelse: { mottarFosterhjemsgodtgjørelse: false },
                opptjeningIUtlandet: [
                    {
                        id: 'opptjening',
                        fom: createISODate('2026-01-01'),
                        tom: createISODate('2026-06-30'),
                        landkode: 'DEU',
                        opptjeningType: OpptjeningAktivitet.ARBEIDSTAKER,
                        navn: 'Arbeidsgiver GmbH',
                    },
                ],
                utenlandskNæring: [
                    {
                        id: 'utenlandsk-næring',
                        næringstype: UtenlandskNæringstype.DAGMAMMA,
                        navnPåVirksomheten: 'Dagmamma AB',
                        identifikasjonsnummer: '556677',
                        land: 'SWE',
                        fraOgMed: createISODate('2025-01-01'),
                        erPågående: true,
                    },
                ],
                harVærtEllerErVernepliktig: true,
            },
            [SøknadStepId.ARBEIDSTID]: {
                arbeidsgivere: [
                    {
                        arbeidsgiverId: 'aktiv',
                        arbeidIPeriode: {
                            type: 'ARBEIDER_REDUSERT',
                            redusertArbeid: {
                                type: 'ULIKE_UKER_TIMER',
                                arbeidsuker: [
                                    {
                                        fraOgMed: createISODate('2026-12-01'),
                                        tilOgMed: createISODate('2026-12-06'),
                                        timer: createISODuration('PT20H0M'),
                                    },
                                ],
                            },
                        },
                    },
                ],
                frilans: {
                    type: 'ARBEIDER_REDUSERT',
                    redusertArbeid: {
                        type: 'TIMER_I_SNITT_PER_UKE',
                        timerISnittPerUke: createISODuration('PT5H0M'),
                    },
                },
                selvstendig: { type: 'ARBEIDER_IKKE' },
            },
            [SøknadStepId.OMSORGSTILBUD]: {
                svarFortid: 'JA',
                svarFremtid: 'JA',
                erLiktHverUke: true,
                fasteDager: { monday: { hours: '2', minutes: '0' }, friday: { hours: '1', minutes: '30' } },
            },
            [SøknadStepId.NATTEVÅK_OG_BEREDSKAP]: {
                nattevåk: { harNattevåk: true, tilleggsinformasjon: 'Våken hver natt.' },
                beredskap: { beredskap: true, tilleggsinformasjon: 'Må være i nærheten.' },
            },
            [SøknadStepId.MEDLEMSKAP]: {
                harBoddIUtlandetSiste12Mnd: true,
                utenlandsoppholdSiste12Mnd: [
                    {
                        id: 'siste',
                        periode: {
                            from: createISODate('2026-01-01'),
                            to: createISODate('2026-02-01'),
                        },
                        landkode: 'ESP',
                        landnavn: 'Spania',
                    },
                ],
                skalBoIUtlandetNeste12Mnd: true,
                utenlandsoppholdNeste12Mnd: [
                    {
                        id: 'neste',
                        periode: {
                            from: createISODate('2027-03-01'),
                            to: createISODate('2027-04-01'),
                        },
                        landkode: 'ITA',
                        landnavn: 'Italia',
                    },
                ],
            },
            [SøknadStepId.LEGEERKLÆRING]: { vedlegg: [vedlegg('legeerklaering')] },
        };

        const dto = søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nn' });

        expect(dto).toBeDefined();
        expect(valideringsfeilMotApiSkjema(dto)).toBeUndefined();
    });

    it('gir gyldig søknad mot API-skjemaet med barn uten fødselsnummer, avsluttet arbeidsforhold og enkeltdager', () => {
        const data: Søknadsdata = {
            ...søknadsdata(),
            [SøknadStepId.OPPLYSNINGER_OM_BARNET]: {
                type: 'annetBarnUtenFnr',
                barnetsNavn: 'Nyfødt Barn',
                barnetsFødselsdato: createISODate('2026-11-01'),
                årsakManglerIdentitetsnummer: 'NYFØDT',
                relasjonTilBarnet: 'MOR',
                fødselsattest: [vedlegg('fodselsattest')],
            },
            [SøknadStepId.ARBEIDSSITUASJON]: {
                ...søknadsdata()[SøknadStepId.ARBEIDSSITUASJON]!,
                arbeidsgivere: [
                    {
                        id: 'avsluttet',
                        navn: 'Tidligere arbeidsgiver',
                        organisasjonsnummer: '888888888',
                        erAnsatt: false,
                        timerPerUke: createISODuration('PT20H0M'),
                    },
                ],
                frilans: {
                    harInntektSomFrilanser: true,
                    type: 'HONORAR',
                    misterHonorar: false,
                    startetFørSisteTreHeleMåneder: true,
                    jobberFortsattSomFrilans: true,
                },
                selvstendig: {
                    harInntektSomSelvstendig: true,
                    harFlereVirksomheter: false,
                    timerPerUke: createISODuration('PT20H0M'),
                    virksomhet: {
                        id: 'virksomhet',
                        næringstype: Næringstype.ANNEN,
                        fom: createISODate('2024-01-01'),
                        tom: createISODate('2026-12-31'),
                        navnPåVirksomheten: 'Konsulent AS',
                        organisasjonsnummer: '999888777',
                        registrertINorge: YesOrNo.YES,
                        harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene: YesOrNo.NO,
                        hattVarigEndringAvNæringsinntektSiste4Kalenderår: YesOrNo.NO,
                        harRegnskapsfører: YesOrNo.NO,
                    },
                },
            },
            [SøknadStepId.ARBEIDSTID]: {
                arbeidsgivere: [],
                selvstendig: {
                    type: 'ARBEIDER_REDUSERT',
                    redusertArbeid: {
                        type: 'TIMER_I_SNITT_PER_UKE',
                        timerISnittPerUke: createISODuration('PT10H0M'),
                    },
                },
            },
            [SøknadStepId.OMSORGSTILBUD]: {
                svarFremtid: 'JA',
                erLiktHverUke: false,
                enkeltdager: { [createISODate('2026-12-02')]: { hours: '3', minutes: '0' } },
            },
            [SøknadStepId.NATTEVÅK_OG_BEREDSKAP]: nattevåkOgBeredskap,
        };

        const dto = søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nb' });

        expect(dto).toBeDefined();
        expect(valideringsfeilMotApiSkjema(dto)).toBeUndefined();
    });

    it('sender tom liste for forhold avsluttet før perioden når sluttidspunkt ikke etterspørres', () => {
        const data = søknadsdata();
        data[SøknadStepId.ARBEIDSSITUASJON]!.arbeidsgivere = [
            { ...aktivArbeidsgiver },
            {
                id: 'avsluttet',
                navn: 'Tidligere arbeidsgiver',
                organisasjonsnummer: '888888888',
                erAnsatt: false,
                timerPerUke: createISODuration('PT20H0M'),
            },
        ];
        data[SøknadStepId.ARBEIDSTID] = arbeidstid;

        const dto = søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nb' });

        expect(JSON.parse(dto!.dataBruktTilUtledningAnnetData!)).toStrictEqual({
            arbeidsforholdAvsluttetFørSøknadsperiode: [],
        });
    });

    it.each([undefined, true, false])(
        'sender v1-kontrakten med ukjent sluttdato uavhengig av tidligere periodesvar %s og arbeidstid',
        (sluttetFørSøknadsperiode) => {
            const data = søknadsdata();
            const avsluttet = {
                id: 'sluttet',
                navn: 'Sluttet',
                organisasjonsnummer: '1',
                erAnsatt: false,
                sluttetFørSøknadsperiode,
                timerPerUke: createISODuration('PT20H0M'),
            };
            data[SøknadStepId.ARBEIDSSITUASJON]!.arbeidsgivere = [{ ...aktivArbeidsgiver }, avsluttet];
            data[SøknadStepId.ARBEIDSTID] = {
                arbeidsgivere: [
                    ...arbeidstid.arbeidsgivere,
                    { arbeidsgiverId: avsluttet.id, arbeidIPeriode: { type: 'ARBEIDER_VANLIG' } },
                ],
            };

            const dto = søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nb' });

            expect(dto?.arbeidsgivere.map((forhold) => forhold.sluttetFørSøknadsperiode)).toEqual([
                false,
                undefined,
            ]);
            expect(dto?.arbeidsgivere[1].arbeidsforhold).toStrictEqual({
                normalarbeidstid: { timerPerUkeISnitt: 'PT20H0M' },
                arbeidIPeriode: { type: 'IKKE_BESVART' },
            });
            expect(somSendesInn(dto?.arbeidsgivere[1])).not.toHaveProperty('sluttetFørSøknadsperiode');
        },
    );

    it('sender startdato dagen før tremånedersgrensen når frilans startet før, som v1', () => {
        const data = søknadsdata();
        data[SøknadStepId.ARBEIDSSITUASJON]!.frilans = {
            harInntektSomFrilanser: true,
            type: 'FRILANS',
            startetFørSisteTreHeleMåneder: true,
            jobberFortsattSomFrilans: true,
            timerPerUke: createISODuration('PT10H0M'),
        };
        data[SøknadStepId.ARBEIDSTID] = { arbeidsgivere: [], frilans: { type: 'ARBEIDER_VANLIG' } };

        const dto = søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nb' });

        expect(dto?.frilans).toMatchObject({ startetFørSisteTreHeleMåneder: true, startdato: '2026-08-31' });
    });

    it('mapper normalarbeidstid og arbeid i perioden for arbeidsgiver', () => {
        const data = søknadsdata();
        data[SøknadStepId.ARBEIDSSITUASJON]!.arbeidsgivere = [{ ...aktivArbeidsgiver }];
        data[SøknadStepId.ARBEIDSTID] = arbeidstid;

        const dto = søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nb' });

        expect(dto?.arbeidsgivere[0].arbeidsforhold).toStrictEqual({
            normalarbeidstid: { timerPerUkeISnitt: 'PT37H30M' },
            arbeidIPeriode: { type: 'ARBEIDER_VANLIG' },
        });
    });

    it('sender enkeltdager i omsorgstilbudet sortert på dato og uten dager med 0 tid', () => {
        const data = søknadsdata();
        data[SøknadStepId.OMSORGSTILBUD] = {
            svarFortid: 'JA',
            erLiktHverUke: false,
            enkeltdager: {
                [createISODate('2026-12-03')]: { hours: '1', minutes: '0' },
                [createISODate('2026-12-02')]: { hours: '2', minutes: '30' },
                [createISODate('2026-12-01')]: { hours: '0', minutes: '0' },
            },
        };
        data[SøknadStepId.NATTEVÅK_OG_BEREDSKAP] = nattevåkOgBeredskap;

        const dto = søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nb' });

        expect(dto?.omsorgstilbud?.enkeltdager).toStrictEqual([
            { dato: '2026-12-02', tid: 'PT2H30M' },
            { dato: '2026-12-03', tid: 'PT1H0M' },
        ]);
    });

    it('sender faste dager i omsorgstilbudet uten dager med 0 tid', () => {
        const data = søknadsdata();
        data[SøknadStepId.OMSORGSTILBUD] = {
            svarFortid: 'JA',
            erLiktHverUke: true,
            fasteDager: { monday: { hours: '2', minutes: '30' }, tuesday: { hours: '0', minutes: '0' } },
        };
        data[SøknadStepId.NATTEVÅK_OG_BEREDSKAP] = nattevåkOgBeredskap;

        const dto = søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nb' });

        expect(somSendesInn(dto?.omsorgstilbud)).toStrictEqual({
            erLiktHverUke: true,
            svarFortid: 'JA',
            ukedager: { mandag: 'PT2H30M' },
        });
    });

    it('sender backendUrl for legeerklæringen', () => {
        const data = søknadsdata();
        data[SøknadStepId.LEGEERKLÆRING] = {
            vedlegg: [
                {
                    id: 'legeerklaering-1',
                    name: 'legeerklaering.pdf',
                    size: 100,
                    type: 'application/pdf',
                    lastModified: 0,
                    url: 'https://frontend.test/vedlegg/legeerklaering-1',
                    backendUrl: 'https://api.test/vedlegg/legeerklaering-1',
                },
            ],
        };

        const dto = søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nb' });

        expect(dto?.vedlegg).toStrictEqual(['https://api.test/vedlegg/legeerklaering-1']);
    });

    it('returnerer undefined når et obligatorisk steg mangler', () => {
        const data = søknadsdata();
        delete data[SøknadStepId.MEDLEMSKAP];

        expect(søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nb' })).toBeUndefined();
    });

    it('returnerer undefined når søker har arbeidsgiver uten svar på arbeidstid', () => {
        const data = søknadsdata();
        data[SøknadStepId.ARBEIDSSITUASJON]!.arbeidsgivere = [{ ...aktivArbeidsgiver }];

        expect(søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nb' })).toBeUndefined();
    });

    it('returnerer undefined når søker har omsorgstilbud uten svar på nattevåk og beredskap', () => {
        const data = søknadsdata();
        data[SøknadStepId.OMSORGSTILBUD] = { svarFremtid: 'JA' };

        expect(søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nb' })).toBeUndefined();
    });
});
