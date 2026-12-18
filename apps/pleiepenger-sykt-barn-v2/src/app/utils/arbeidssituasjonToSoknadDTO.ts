import type { ArbeidssituasjonSøknadsdata } from '@app/types/ArbeidssituasjonSoknadsdata';
import type { ArbeidIPeriodeSøknadsdata, ArbeidstidSøknadsdata } from '@app/types/ArbeidstidSoknadsdata';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { erVirksomhetRegnetSomNyoppstartet } from '@sif/soknad-forms';
import { getCountryName, type ISODate, type ISODuration } from '@sif/utils';

import { getDagenFørStartdatoForNySomFrilanser } from '../steps/arbeidssituasjon/arbeidssituasjonStegUtils';

type ArbeidssituasjonDTO = Pick<
    pleiepengerSyktBarnSoknad.PleiepengerSyktBarnSøknadWritable,
    | 'arbeidsgivere'
    | 'frilans'
    | 'selvstendigNæringsdrivende'
    | 'omsorgsstønad'
    | 'fosterhjemgodtgjørelse'
    | 'opptjeningIUtlandet'
    | 'utenlandskNæring'
    | 'harVærtEllerErVernepliktig'
>;

const toArbeidIPeriode = (arbeid?: ArbeidIPeriodeSøknadsdata) => {
    if (!arbeid || arbeid.type !== 'ARBEIDER_REDUSERT') {
        return { type: arbeid?.type ?? 'IKKE_BESVART' } satisfies pleiepengerSyktBarnSoknad.ArbeidIPeriode;
    }
    if (arbeid.redusertArbeid.type === 'TIMER_I_SNITT_PER_UKE') {
        return {
            type: 'ARBEIDER_REDUSERT',
            redusertArbeid: {
                type: 'TIMER_I_SNITT_PER_UKE',
                timerPerUke: arbeid.redusertArbeid.timerISnittPerUke,
            },
        } satisfies pleiepengerSyktBarnSoknad.ArbeidIPeriode;
    }
    return {
        type: 'ARBEIDER_REDUSERT',
        redusertArbeid: {
            type: 'ULIKE_UKER_TIMER',
            arbeidsuker: arbeid.redusertArbeid.arbeidsuker.map(({ fraOgMed, tilOgMed, timer }) => ({
                periode: { fraOgMed, tilOgMed },
                timer,
            })),
        },
    } satisfies pleiepengerSyktBarnSoknad.ArbeidIPeriode;
};

const toArbeidsforhold = (timerPerUkeISnitt?: ISODuration, arbeidIPeriode?: ArbeidIPeriodeSøknadsdata) =>
    timerPerUkeISnitt === undefined
        ? undefined
        : {
              normalarbeidstid: { timerPerUkeISnitt },
              arbeidIPeriode: toArbeidIPeriode(arbeidIPeriode),
          };

export const arbeidssituasjonToSoknadDTO = (
    data: ArbeidssituasjonSøknadsdata,
    locale: 'nb' | 'nn',
    fraOgMed: ISODate,
    arbeidstid?: ArbeidstidSøknadsdata,
) => {
    const omsorgsstønad = !data.omsorgsstønad.mottarOmsorgsstønad
        ? ({
              type: 'MOTTAR_IKKE',
              mottarOmsorgsstønad: false,
          } as const)
        : data.omsorgsstønad.mottarHelePerioden
          ? ({
                type: 'MOTTAR_I_HELE_PERIODEN',
                mottarOmsorgsstønad: true,
                antallTimerIUken: data.omsorgsstønad.antallTimerIUken!,
            } as const)
          : ({
                type: 'MOTTAR_I_DELER_AV_PERIODEN',
                mottarOmsorgsstønad: true,
                antallTimerIUken: data.omsorgsstønad.antallTimerIUken!,
                startdato: data.omsorgsstønad.startdato,
                sluttdato: data.omsorgsstønad.sluttdato,
            } as const);

    const fosterhjem = !data.fosterhjemsgodtgjørelse.mottarFosterhjemsgodtgjørelse
        ? ({
              type: 'MOTTAR_IKKE',
              mottarFosterhjemsgodtgjørelse: false,
          } as const)
        : data.fosterhjemsgodtgjørelse.erFrikjøptFraJobb
          ? ({
                type: 'MOTTAR_FRIKJØPT',
                mottarFosterhjemsgodtgjørelse: true,
                erFrikjøptFraJobb: true,
                frikjøptBeskrivelse: data.fosterhjemsgodtgjørelse.frikjøptBeskrivelse!,
            } as const)
          : ({
                type: data.fosterhjemsgodtgjørelse.mottarHelePerioden
                    ? 'MOTTAR_I_HELE_PERIODEN'
                    : 'MOTTAR_I_DELER_AV_PERIODEN',
                mottarFosterhjemsgodtgjørelse: true,
                erFrikjøptFraJobb: false,
                startdato: data.fosterhjemsgodtgjørelse.startdato,
                sluttdato: data.fosterhjemsgodtgjørelse.sluttdato,
            } as const);

    const virksomhet = data.selvstendig.virksomhet;
    return {
        arbeidsgivere: data.arbeidsgivere.map((forhold) => ({
            navn: forhold.navn,
            organisasjonsnummer: forhold.organisasjonsnummer,
            erAnsatt: forhold.erAnsatt,
            sluttetFørSøknadsperiode: forhold.erAnsatt ? false : undefined,
            arbeidsforhold: toArbeidsforhold(
                forhold.timerPerUke,
                forhold.erAnsatt
                    ? arbeidstid?.arbeidsgivere.find(({ arbeidsgiverId }) => arbeidsgiverId === forhold.id)
                          ?.arbeidIPeriode
                    : undefined,
            ),
        })),
        frilans: {
            harInntektSomFrilanser: data.frilans.harInntektSomFrilanser,
            type: data.frilans.type,
            misterHonorar: data.frilans.misterHonorar,
            startetFørSisteTreHeleMåneder: data.frilans.startetFørSisteTreHeleMåneder,
            startdato: data.frilans.startetFørSisteTreHeleMåneder
                ? getDagenFørStartdatoForNySomFrilanser(fraOgMed)
                : data.frilans.startdato,
            jobberFortsattSomFrilans: data.frilans.jobberFortsattSomFrilans,
            sluttdato: data.frilans.sluttdato,
            arbeidsforhold: toArbeidsforhold(data.frilans.timerPerUke, arbeidstid?.frilans),
        },
        selvstendigNæringsdrivende: {
            harInntektSomSelvstendig: data.selvstendig.harInntektSomSelvstendig,
            arbeidsforhold: toArbeidsforhold(data.selvstendig.timerPerUke, arbeidstid?.selvstendig),
            virksomhet: virksomhet
                ? {
                      fraOgMed: virksomhet.fom,
                      tilOgMed: virksomhet.tom,
                      næringstype: virksomhet.næringstype,
                      fiskerErPåBladB:
                          virksomhet.fiskerErPåBladB === undefined ? undefined : virksomhet.fiskerErPåBladB === 'yes',
                      erNyoppstartet: erVirksomhetRegnetSomNyoppstartet(virksomhet.fom),
                      næringsinntekt: virksomhet.næringsinntekt,
                      navnPåVirksomheten: virksomhet.navnPåVirksomheten,
                      organisasjonsnummer: virksomhet.organisasjonsnummer,
                      registrertINorge: virksomhet.registrertINorge === 'yes',
                      registrertIUtlandet:
                          virksomhet.registrertINorge === 'yes' || !virksomhet.registrertILand
                              ? undefined
                              : {
                                    landkode: virksomhet.registrertILand,
                                    landnavn: getCountryName(virksomhet.registrertILand, locale),
                                },
                      harFlereAktiveVirksomheter: data.selvstendig.harFlereVirksomheter ?? false,
                      yrkesaktivSisteTreFerdigliknedeÅrene: virksomhet.blittYrkesaktivDato
                          ? { oppstartsdato: virksomhet.blittYrkesaktivDato }
                          : undefined,
                      varigEndring: virksomhet.varigEndringINæringsinntekt_dato
                          ? {
                                dato: virksomhet.varigEndringINæringsinntekt_dato,
                                forklaring: virksomhet.varigEndringINæringsinntekt_forklaring ?? '',
                                inntektEtterEndring: virksomhet.varigEndringINæringsinntekt_inntektEtterEndring ?? 0,
                            }
                          : undefined,
                      regnskapsfører:
                          virksomhet.harRegnskapsfører === 'yes'
                              ? {
                                    navn: virksomhet.regnskapsfører_navn ?? '',
                                    telefon: virksomhet.regnskapsfører_telefon ?? '',
                                }
                              : undefined,
                  }
                : undefined,
        },
        omsorgsstønad,
        fosterhjemgodtgjørelse: fosterhjem,
        opptjeningIUtlandet: data.opptjeningIUtlandet.map((opptjening) => ({
            fraOgMed: opptjening.fom,
            tilOgMed: opptjening.tom,
            land: {
                landkode: opptjening.landkode,
                landnavn: getCountryName(opptjening.landkode, locale),
            },
            navn: opptjening.navn,
            opptjeningType: opptjening.opptjeningType,
        })),
        utenlandskNæring: data.utenlandskNæring.map((næring) => ({
            fraOgMed: næring.fraOgMed,
            tilOgMed: næring.tilOgMed,
            land: {
                landkode: næring.land,
                landnavn: getCountryName(næring.land, locale),
            },
            navnPåVirksomheten: næring.navnPåVirksomheten,
            næringstype: næring.næringstype,
            organisasjonsnummer: næring.identifikasjonsnummer,
        })),
        harVærtEllerErVernepliktig: data.harVærtEllerErVernepliktig,
    } satisfies ArbeidssituasjonDTO;
};
