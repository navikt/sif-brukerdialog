import type { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import type { Søker } from '@sif/api/k9-brukerdialog-prosessering';
import { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { dateToISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import { søknadsdataToSøknadDTO } from '../soknadsdataToSoknadDTO';

const søker: Søker = {
    aktørId: '123',
    etternavn: 'Søker',
    fornavn: 'Sigrid',
    fødselsdato: dateToISODate('1990-01-01'),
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
            fødselsdato: dateToISODate('2020-01-01'),
        },
    },
    [SøknadStepId.TIDSROM]: {
        fraOgMed: dateToISODate('2026-12-01'),
        tilOgMed: dateToISODate('2026-12-10'),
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

const somSendesInn = (data: ReturnType<typeof søknadsdataToSøknadDTO>) =>
    JSON.parse(JSON.stringify(data)) as unknown;

describe('søknadsdataToSøknadDTO', () => {
    it('bygger hele payloaden fra en enkel søknad', () => {
        const dto = søknadsdataToSøknadDTO({ søker, søknadsdata: søknadsdata(), språk: 'nb' });

        expect(somSendesInn(dto)).toStrictEqual({
            apiDataVersjon: 'Søknad-1.2.1',
            søkerNorskIdent: '00000000000',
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
            omsorgsstønad: { type: 'OmsorgsstønadMottarIkke', mottarOmsorgsstønad: false },
            fosterhjemgodtgjørelse: {
                type: 'FosterhjemsgodtgjørelseMottarIkke',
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
        expect(
            pleiepengerSyktBarnSoknad.zPleiepengerSyktBarnSøknad.safeParse({
                ...dto,
                harBekreftetOpplysninger: true,
            }).success,
        ).toBe(true);
    });

    it('bevarer utledningsdata og mapper omsorgstilbud, arbeidstid og vedlegg', () => {
        const data = søknadsdata();
        const arbeidssituasjon = data[SøknadStepId.ARBEIDSSITUASJON]!;
        arbeidssituasjon.arbeidsgivere = [
            {
                id: 'aktiv',
                navn: 'Aktiv arbeidsgiver',
                organisasjonsnummer: '999999999',
                erAnsatt: true,
                timerPerUke: 37.5,
            },
            {
                id: 'avsluttet',
                navn: 'Tidligere arbeidsgiver',
                organisasjonsnummer: '888888888',
                erAnsatt: false,
                sluttetFørSøknadsperiode: true,
            },
        ];
        data[SøknadStepId.ARBEIDSTID] = {
            arbeidsgivere: [
                { arbeidsgiverId: 'aktiv', arbeidIPeriode: { type: 'ARBEIDER_VANLIG' } },
            ],
        };
        data[SøknadStepId.OMSORGSTILBUD] = {
            svarFortid: 'JA',
            erLiktHverUke: false,
            enkeltdager: {
                [dateToISODate('2026-12-02')]: { hours: '2', minutes: '30' },
                [dateToISODate('2026-12-01')]: { hours: '0', minutes: '0' },
            },
        };
        data[SøknadStepId.NATTEVÅK_OG_BEREDSKAP] = {
            nattevåk: { harNattevåk: true, tilleggsinformasjon: 'Tillegg' },
            beredskap: { beredskap: false },
        };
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

        expect(dto?.omsorgstilbud).toStrictEqual({
            erLiktHverUke: false,
            svarFortid: 'JA',
            svarFremtid: undefined,
            enkeltdager: [{ dato: '2026-12-02', tid: 'PT2H30M' }],
        });
        expect(dto?.vedlegg).toStrictEqual(['https://api.test/vedlegg/legeerklaering-1']);
        expect(dto?.dataBruktTilUtledningAnnetData).toBe(
            JSON.stringify({
                arbeidsforholdAvsluttetFørSøknadsperiode: [
                    {
                        erAnsatt: false,
                        sluttetFørSøknadsdato: true,
                        navn: 'Aktiv arbeidsgiver',
                        orgnr: '999999999',
                    },
                ],
            }),
        );
        expect(dto?.arbeidsgivere[0].arbeidsforhold).toStrictEqual({
            normalarbeidstid: { timerPerUkeISnitt: 'PT37H30M' },
            arbeidIPeriode: { type: 'ARBEIDER_VANLIG' },
        });
        expect(dto?.nattevåk).toStrictEqual({ harNattevåk: true, tilleggsinformasjon: 'Tillegg' });
        expect(dto?.beredskap).toStrictEqual({ beredskap: false });
        expect(
            pleiepengerSyktBarnSoknad.zPleiepengerSyktBarnSøknad.safeParse({
                ...dto,
                harBekreftetOpplysninger: true,
            }).success,
        ).toBe(true);
    });

    it('returnerer undefined når et obligatorisk steg mangler', () => {
        const data = søknadsdata();
        delete data[SøknadStepId.MEDLEMSKAP];

        expect(søknadsdataToSøknadDTO({ søker, søknadsdata: data, språk: 'nb' })).toBeUndefined();

        const manglerArbeidstid = søknadsdata();
        manglerArbeidstid[SøknadStepId.ARBEIDSSITUASJON]!.arbeidsgivere.push({
            id: 'aktiv',
            navn: 'Arbeidsgiver',
            organisasjonsnummer: '999999999',
            erAnsatt: true,
            timerPerUke: 37.5,
        });
        expect(søknadsdataToSøknadDTO({ søker, søknadsdata: manglerArbeidstid, språk: 'nb' })).toBeUndefined();

        const manglerNattevåk = søknadsdata();
        manglerNattevåk[SøknadStepId.OMSORGSTILBUD] = { svarFremtid: 'JA' };
        expect(søknadsdataToSøknadDTO({ søker, søknadsdata: manglerNattevåk, språk: 'nb' })).toBeUndefined();
    });
});
