import { AppText, useAppIntl } from '@app/i18n';
import { Box, FormSummary, Heading, List, VStack } from '@navikt/ds-react';
import { capsFirstCharacter, dateFormatter, type ISODate, ISODurationToDuration } from '@sif/utils';

import type { SøknadApiData } from '../../../types/SoknadApiData';
import { SøknadStepId } from '../../../types/SoknadStepId';
import { SummaryEditFooter } from './SummaryEditFooter';

type Dto = Omit<SøknadApiData, 'harBekreftetOpplysninger'>;
type Arbeidsforhold = NonNullable<Dto['frilans']>['arbeidsforhold'];
type Fraværsdag = NonNullable<Arbeidsforhold>['arbeidIPeriode']['enkeltdagerFravær'][number];

/** Grupperer dagene per måned, som i v1 (TidEnkeltdager) */
const FraværPerMåned = ({ dager }: { dager: Fraværsdag[] }) => {
    const { locale } = useAppIntl();
    const måneder = new Map<string, Fraværsdag[]>();
    [...dager]
        .sort((a, b) => a.dato.localeCompare(b.dato))
        .forEach((dag) => {
            const måned = dag.dato.substring(0, 7);
            måneder.set(måned, [...(måneder.get(måned) ?? []), dag]);
        });

    return (
        <VStack gap="space-32">
            {[...måneder.entries()].map(([måned, dagerIMåned]) => (
                <div key={måned}>
                    <Heading level="5" size="xsmall" spacing>
                        {dateFormatter.MonthFullYear(dagerIMåned[0].dato as ISODate, locale)}
                    </Heading>
                    <List>
                        {dagerIMåned.map(({ dato, tid }) => {
                            const duration = ISODurationToDuration(tid);
                            const timer = Number(duration.hours || 0);
                            const minutter = Number(duration.minutes || 0);
                            return (
                                <List.Item key={dato}>
                                    {capsFirstCharacter(dateFormatter.dayCompactDate(dato as ISODate, locale))}:{' '}
                                    {timer === 0 && minutter === 0 ? (
                                        '-'
                                    ) : (
                                        <AppText id="oppsummeringSteg.fravær.tid" values={{ timer, minutter }} />
                                    )}
                                </List.Item>
                            );
                        })}
                    </List>
                </div>
            ))}
        </VStack>
    );
};

const ArbeidstidSvar = ({
    tittel,
    hvor,
    arbeidsforhold,
}: {
    tittel: string;
    hvor: string;
    arbeidsforhold: NonNullable<Arbeidsforhold>;
}) => {
    return (
        <FormSummary.Answer>
            <FormSummary.Label>
                <Box paddingBlock="space-12">
                    <Heading level="3" size="small">
                        {tittel}
                    </Heading>
                </Box>
            </FormSummary.Label>
            <FormSummary.Value>
                <FormSummary.Answers>
                    <FormSummary.Answer>
                        <FormSummary.Label>
                            <AppText id="oppsummeringSteg.fravær.spørsmål" values={{ hvor }} />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <AppText
                                id={
                                    arbeidsforhold.arbeidIPeriode.jobberIPerioden === 'HELT_FRAVÆR'
                                        ? 'oppsummeringSteg.fravær.helt'
                                        : arbeidsforhold.arbeidIPeriode.jobberIPerioden === 'REDUSERT'
                                          ? 'oppsummeringSteg.fravær.redusert'
                                          : 'oppsummeringSteg.fravær.vanlig'
                                }
                            />
                        </FormSummary.Value>
                    </FormSummary.Answer>
                    {arbeidsforhold.arbeidIPeriode.jobberIPerioden === 'REDUSERT' && (
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <Heading level="4" size="xsmall">
                                    <AppText id="oppsummeringSteg.fravær.timer" />
                                </Heading>
                            </FormSummary.Label>
                            <FormSummary.Value>
                                <FraværPerMåned dager={arbeidsforhold.arbeidIPeriode.enkeltdagerFravær} />
                            </FormSummary.Value>
                        </FormSummary.Answer>
                    )}
                </FormSummary.Answers>
            </FormSummary.Value>
        </FormSummary.Answer>
    );
};

export const ArbeidstidOppsummering = ({ data }: { data: Dto }) => {
    const { text } = useAppIntl();
    const { arbeidsgivere, frilans, selvstendigNæringsdrivende } = data;
    const aktiveAnsatte = arbeidsgivere.filter((arbeidsgiver) => arbeidsgiver.arbeidsforhold !== undefined);
    const harFravær =
        aktiveAnsatte.length > 0 || !!frilans?.arbeidsforhold || !!selvstendigNæringsdrivende?.arbeidsforhold;
    if (!harFravær) {
        return null;
    }

    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <AppText id="oppsummeringSteg.fravær.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                {aktiveAnsatte.map((arbeidsgiver) => (
                    <ArbeidstidSvar
                        key={arbeidsgiver.organisasjonsnummer ?? arbeidsgiver.navn}
                        tittel={text('oppsummeringSteg.arbeid.arbeidsgiverTittel', {
                            navn: arbeidsgiver.navn,
                            organisasjonsnummer: arbeidsgiver.organisasjonsnummer,
                        })}
                        hvor={text('oppsummeringSteg.fravær.somAnsatt', {
                            navn: arbeidsgiver.navn,
                        })}
                        arbeidsforhold={arbeidsgiver.arbeidsforhold!}
                    />
                ))}
                {frilans?.arbeidsforhold && (
                    <ArbeidstidSvar
                        tittel={text('oppsummeringSteg.arbeid.frilans')}
                        hvor={text('oppsummeringSteg.fravær.somFrilanser')}
                        arbeidsforhold={frilans.arbeidsforhold}
                    />
                )}
                {selvstendigNæringsdrivende?.arbeidsforhold && (
                    <ArbeidstidSvar
                        tittel={text('oppsummeringSteg.arbeid.selvstendig')}
                        hvor={text('oppsummeringSteg.fravær.somSelvstendig')}
                        arbeidsforhold={selvstendigNæringsdrivende.arbeidsforhold}
                    />
                )}
            </FormSummary.Answers>
            <SummaryEditFooter stepId={SøknadStepId.ARBEIDSTID} />
        </FormSummary>
    );
};
