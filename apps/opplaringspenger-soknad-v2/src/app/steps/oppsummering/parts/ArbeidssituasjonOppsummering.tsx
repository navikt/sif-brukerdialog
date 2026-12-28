import { AppText, useAppIntl } from '@app/i18n';
import { syncArbeidsgivere } from '@app/steps/arbeidssituasjon/arbeidssituasjonStegUtils';
import { FormSummary, Heading, List } from '@navikt/ds-react';
import { useArbeidsgivere } from '@sif/api/k9-brukerdialog-prosessering';
import { YesOrNo } from '@sif/rhf';
import { Næringstype, UtenlandskNæringFormSummaryAnswers, type Virksomhet, VirksomhetSummary } from '@sif/soknad-forms';
import { createISODate, dateFormatter, type ISODate } from '@sif/utils';

import type { SøknadApiData } from '../../../types/SoknadApiData';
import { SøknadStepId } from '../../../types/SoknadStepId';
import { SummaryEditFooter } from './SummaryEditFooter';

type Dto = Omit<SøknadApiData, 'harBekreftetOpplysninger'>;

const yesOrNo = (value: boolean | undefined) => (value === undefined ? undefined : value ? YesOrNo.YES : YesOrNo.NO);

type VirksomhetDto = NonNullable<Dto['selvstendigNæringsdrivende']>['virksomhet'];

const toVirksomhet = (virksomhet: VirksomhetDto): Virksomhet => ({
    id: virksomhet.organisasjonsnummer ?? virksomhet.navnPåVirksomheten,
    navnPåVirksomheten: virksomhet.navnPåVirksomheten,
    fom: virksomhet.fraOgMed,
    tom: virksomhet.tilOgMed,
    erPågående: !virksomhet.tilOgMed,
    registrertINorge: virksomhet.registrertINorge ? YesOrNo.YES : YesOrNo.NO,
    registrertILand: virksomhet.registrertIUtlandet?.landkode,
    organisasjonsnummer: virksomhet.organisasjonsnummer,
    næringstype: virksomhet.næringstype as Næringstype,
    fiskerErPåBladB: yesOrNo(virksomhet.fiskerErPåBladB),
    næringsinntekt: virksomhet.næringsinntekt,
    harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene: virksomhet.erNyoppstartet
        ? yesOrNo(virksomhet.yrkesaktivSisteTreFerdigliknedeÅrene !== undefined)
        : undefined,
    blittYrkesaktivDato: virksomhet.yrkesaktivSisteTreFerdigliknedeÅrene?.oppstartsdato,
    hattVarigEndringAvNæringsinntektSiste4Kalenderår: virksomhet.erNyoppstartet
        ? undefined
        : yesOrNo(virksomhet.varigEndring !== undefined),
    varigEndringINæringsinntekt_dato: virksomhet.varigEndring?.dato,
    varigEndringINæringsinntekt_inntektEtterEndring: virksomhet.varigEndring?.inntektEtterEndring,
    varigEndringINæringsinntekt_forklaring: virksomhet.varigEndring?.forklaring,
    harRegnskapsfører: yesOrNo(virksomhet.regnskapsfører !== undefined) ?? YesOrNo.NO,
    regnskapsfører_navn: virksomhet.regnskapsfører?.navn,
    regnskapsfører_telefon: virksomhet.regnskapsfører?.telefon,
});

/** Frilansoppdrag er ikke en del av søknadsdata. Henter dem med samme spørring som arbeidssituasjonssteget. */
const useFrilansoppdrag = (fraOgMed: string, tilOgMed: string) => {
    const { data } = useArbeidsgivere(createISODate(fraOgMed), createISODate(tilOgMed), {
        inkluderAlleAnsettelsesperioder: true,
        frilansoppdrag: true,
    });
    return data ? syncArbeidsgivere(data).frilansoppdrag : [];
};

interface Props {
    data: Dto;
}

export const ArbeidssituasjonOppsummering = ({
    data: {
        fraOgMed,
        tilOgMed,
        arbeidsgivere,
        frilans,
        selvstendigNæringsdrivende,
        opptjeningIUtlandet,
        utenlandskNæring,
        harVærtEllerErVernepliktig,
    },
}: Props) => {
    const { locale, text } = useAppIntl();
    const frilansoppdrag = useFrilansoppdrag(fraOgMed, tilOgMed);

    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <AppText id="oppsummeringSteg.arbeid.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                {arbeidsgivere.length === 0 ? (
                    <FormSummary.Answer>
                        <FormSummary.Label>
                            <AppText id="oppsummeringSteg.arbeid.arbeidsgivere" />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <List>
                                <List.Item>
                                    <AppText id="oppsummeringSteg.arbeid.ingenArbeidsgiver" />
                                </List.Item>
                            </List>
                        </FormSummary.Value>
                    </FormSummary.Answer>
                ) : (
                    arbeidsgivere.map((arbeidsgiver) => (
                        <FormSummary.Answer key={arbeidsgiver.organisasjonsnummer ?? arbeidsgiver.navn}>
                            <FormSummary.Label>
                                <Heading level="3" size="small">
                                    <AppText
                                        id="oppsummeringSteg.arbeid.arbeidsgiverTittel"
                                        values={{
                                            navn: arbeidsgiver.navn,
                                            organisasjonsnummer: arbeidsgiver.organisasjonsnummer,
                                        }}
                                    />
                                </Heading>
                            </FormSummary.Label>
                            <FormSummary.Value>
                                <List>
                                    <List.Item>
                                        <AppText
                                            id={
                                                arbeidsgiver.erAnsatt
                                                    ? 'oppsummeringSteg.arbeid.ansatt'
                                                    : 'oppsummeringSteg.arbeid.ikkeAnsatt'
                                            }
                                        />
                                    </List.Item>
                                    {arbeidsgiver.arbeidsforhold && (
                                        <List.Item>
                                            <AppText
                                                id={
                                                    arbeidsgiver.erAnsatt
                                                        ? 'oppsummeringSteg.arbeid.normalTid'
                                                        : 'oppsummeringSteg.arbeid.normalTidAvsluttet'
                                                }
                                                values={{
                                                    timer: arbeidsgiver.arbeidsforhold.jobberNormaltTimer,
                                                }}
                                            />
                                        </List.Item>
                                    )}
                                </List>
                            </FormSummary.Value>
                        </FormSummary.Answer>
                    ))
                )}

                <FormSummary.Answer>
                    <FormSummary.Label>
                        <Heading level="3" size="small">
                            <AppText id="oppsummeringSteg.arbeid.frilans" />
                        </Heading>
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <List>
                            {!frilans ? (
                                <List.Item>
                                    <AppText id="oppsummeringSteg.arbeid.ikkeFrilanser" />
                                </List.Item>
                            ) : (
                                <>
                                    <List.Item>
                                        <AppText
                                            id="oppsummeringSteg.arbeid.frilansStart"
                                            values={{
                                                dato: dateFormatter.compact(frilans.startdato as ISODate, locale),
                                            }}
                                        />
                                    </List.Item>
                                    {frilans.sluttdato && (
                                        <List.Item>
                                            <AppText
                                                id="oppsummeringSteg.arbeid.frilansSlutt"
                                                values={{
                                                    dato: dateFormatter.compact(frilans.sluttdato as ISODate, locale),
                                                }}
                                            />
                                        </List.Item>
                                    )}
                                    {frilans.jobberFortsattSomFrilans && (
                                        <List.Item>
                                            <AppText id="oppsummeringSteg.arbeid.fortsattFrilanser" />
                                        </List.Item>
                                    )}
                                    {frilans.arbeidsforhold && (
                                        <List.Item>
                                            <AppText
                                                id="oppsummeringSteg.arbeid.normalTid"
                                                values={{
                                                    timer: frilans.arbeidsforhold.jobberNormaltTimer,
                                                }}
                                            />
                                        </List.Item>
                                    )}
                                    {frilansoppdrag.length > 0 && (
                                        <List.Item>
                                            <AppText id="oppsummeringSteg.arbeid.frilansoppdrag" />
                                            <List>
                                                {frilansoppdrag.map((oppdrag) => (
                                                    <List.Item key={oppdrag.id}>{oppdrag.navn}</List.Item>
                                                ))}
                                            </List>
                                        </List.Item>
                                    )}
                                </>
                            )}
                        </List>
                    </FormSummary.Value>
                </FormSummary.Answer>

                <FormSummary.Answer>
                    <FormSummary.Label>
                        <Heading level="3" size="small">
                            <AppText id="oppsummeringSteg.arbeid.selvstendig" />
                        </Heading>
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <List>
                            {!selvstendigNæringsdrivende ? (
                                <List.Item>
                                    <AppText id="oppsummeringSteg.arbeid.ikkeSelvstendig" />
                                </List.Item>
                            ) : (
                                <>
                                    <List.Item>
                                        <AppText id="oppsummeringSteg.arbeid.erSelvstendig" />
                                    </List.Item>
                                    <List.Item>
                                        <AppText
                                            id={
                                                selvstendigNæringsdrivende.virksomhet.harFlereAktiveVirksomheter
                                                    ? 'oppsummeringSteg.arbeid.flereVirksomheter'
                                                    : 'oppsummeringSteg.arbeid.enVirksomhet'
                                            }
                                        />
                                    </List.Item>
                                    <List.Item>
                                        <AppText
                                            id="oppsummeringSteg.arbeid.normalTid"
                                            values={{
                                                timer: selvstendigNæringsdrivende.arbeidsforhold.jobberNormaltTimer,
                                            }}
                                        />
                                    </List.Item>
                                    <List.Item title={text('oppsummeringSteg.arbeid.virksomhet')}>
                                        <VirksomhetSummary
                                            variant="expansion-card"
                                            virksomhet={toVirksomhet(selvstendigNæringsdrivende.virksomhet)}
                                            harFlereVirksomheter={
                                                selvstendigNæringsdrivende.virksomhet.harFlereAktiveVirksomheter
                                            }
                                        />
                                    </List.Item>
                                </>
                            )}
                        </List>
                    </FormSummary.Value>
                </FormSummary.Answer>

                <FormSummary.Answer>
                    <FormSummary.Label>
                        <Heading level="3" size="small">
                            <AppText id="oppsummeringSteg.arbeid.opptjeningUtland" />
                        </Heading>
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <List>
                            <List.Item>
                                <AppText
                                    id={
                                        opptjeningIUtlandet.length === 0
                                            ? 'oppsummeringSteg.arbeid.opptjeningUtlandNei'
                                            : 'oppsummeringSteg.arbeid.opptjeningUtlandJa'
                                    }
                                />
                            </List.Item>
                            {opptjeningIUtlandet.length > 0 && (
                                <List.Item
                                    title={text(
                                        opptjeningIUtlandet.length === 1
                                            ? 'oppsummeringSteg.arbeid.opptjeningPeriode'
                                            : 'oppsummeringSteg.arbeid.opptjeningPerioder',
                                    )}>
                                    <List>
                                        {opptjeningIUtlandet.map((item, index) => (
                                            <List.Item key={`${item.navn}-${index}`}>
                                                <div>
                                                    <strong>
                                                        <AppText
                                                            id="oppsummeringSteg.arbeid.opptjeningPeriodeTittel"
                                                            values={{
                                                                periode: `${dateFormatter.dateShortMonthYear(
                                                                    item.fraOgMed,
                                                                    locale,
                                                                )} - ${dateFormatter.dateShortMonthYear(
                                                                    item.tilOgMed,
                                                                    locale,
                                                                )}`,
                                                            }}
                                                        />
                                                    </strong>
                                                </div>
                                                <AppText
                                                    id="oppsummeringSteg.arbeid.opptjeningInfo"
                                                    values={{
                                                        land: item.land.landnavn,
                                                        type: item.opptjeningType.toLowerCase(),
                                                        hvor: item.navn,
                                                    }}
                                                />
                                            </List.Item>
                                        ))}
                                    </List>
                                </List.Item>
                            )}
                        </List>
                    </FormSummary.Value>
                </FormSummary.Answer>

                <FormSummary.Answer>
                    <FormSummary.Label>
                        <Heading level="3" size="small">
                            <AppText id="oppsummeringSteg.arbeid.utenlandskNæring" />
                        </Heading>
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <List>
                            <List.Item>
                                <AppText
                                    id={
                                        utenlandskNæring.length === 0
                                            ? 'oppsummeringSteg.arbeid.utenlandskNæringNei'
                                            : 'oppsummeringSteg.arbeid.utenlandskNæringJa'
                                    }
                                />
                            </List.Item>
                            {utenlandskNæring.length > 0 && (
                                <List.Item
                                    title={text(
                                        utenlandskNæring.length === 1
                                            ? 'oppsummeringSteg.arbeid.utenlandskNæringEn'
                                            : 'oppsummeringSteg.arbeid.utenlandskNæringFlere',
                                    )}>
                                    {utenlandskNæring.map((næring, index) => (
                                        <FormSummary key={`${næring.navnPåVirksomheten}-${index}`}>
                                            <FormSummary.Header>
                                                <FormSummary.Heading level="4">
                                                    {næring.navnPåVirksomheten}
                                                </FormSummary.Heading>
                                            </FormSummary.Header>
                                            <UtenlandskNæringFormSummaryAnswers næring={næring} />
                                        </FormSummary>
                                    ))}
                                </List.Item>
                            )}
                        </List>
                    </FormSummary.Value>
                </FormSummary.Answer>

                {harVærtEllerErVernepliktig !== undefined && (
                    <FormSummary.Answer>
                        <FormSummary.Label>
                            <AppText id="oppsummeringSteg.arbeid.verneplikt" />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <AppText
                                id={
                                    harVærtEllerErVernepliktig
                                        ? 'oppsummeringSteg.arbeid.vernepliktJa'
                                        : 'oppsummeringSteg.arbeid.vernepliktNei'
                                }
                            />
                        </FormSummary.Value>
                    </FormSummary.Answer>
                )}
            </FormSummary.Answers>
            <SummaryEditFooter stepId={SøknadStepId.ARBEIDSSITUASJON} />
        </FormSummary>
    );
};
