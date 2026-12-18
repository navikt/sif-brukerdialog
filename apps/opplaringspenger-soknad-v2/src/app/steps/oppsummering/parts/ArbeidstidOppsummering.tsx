import { Box, FormSummary, Heading, List } from '@navikt/ds-react';
import { dateFormatter, type ISODate, ISODurationToDuration } from '@sif/utils';

import type { SøknadApiData } from '../../../types/SoknadApiData';
import { SøknadStepId } from '../../../types/SoknadStepId';
import { OppsummeringText, useOppsummeringIntl } from '../i18n';
import { SummaryEditFooter } from './SummaryEditFooter';

type Dto = Omit<SøknadApiData, 'harBekreftetOpplysninger'>;
type Arbeidsforhold = NonNullable<Dto['frilans']>['arbeidsforhold'];

const ArbeidstidSvar = ({
    tittel,
    hvor,
    arbeidsforhold,
}: {
    tittel: string;
    hvor: string;
    arbeidsforhold: NonNullable<Arbeidsforhold>;
}) => {
    const { locale } = useOppsummeringIntl();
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
                            <OppsummeringText id="oppsummering.fravær.spørsmål" values={{ hvor }} />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <OppsummeringText
                                id={
                                    arbeidsforhold.arbeidIPeriode.jobberIPerioden === 'HELT_FRAVÆR'
                                        ? 'oppsummering.fravær.helt'
                                        : arbeidsforhold.arbeidIPeriode.jobberIPerioden === 'REDUSERT'
                                          ? 'oppsummering.fravær.redusert'
                                          : 'oppsummering.fravær.vanlig'
                                }
                            />
                        </FormSummary.Value>
                    </FormSummary.Answer>
                    {arbeidsforhold.arbeidIPeriode.jobberIPerioden === 'REDUSERT' && (
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <Heading level="4" size="xsmall">
                                    <OppsummeringText id="oppsummering.fravær.timer" />
                                </Heading>
                            </FormSummary.Label>
                            <FormSummary.Value>
                                <List>
                                    {arbeidsforhold.arbeidIPeriode.enkeltdagerFravær.map(({ dato, tid }) => {
                                        const duration = ISODurationToDuration(tid);
                                        const timer = Number(duration.hours || 0);
                                        const minutter = Number(duration.minutes || 0);
                                        return (
                                            <List.Item key={dato}>
                                                {dateFormatter.dayDateShortMonth(dato as ISODate, locale)}:{' '}
                                                {timer === 0 && minutter === 0 ? (
                                                    '-'
                                                ) : (
                                                    <OppsummeringText
                                                        id="oppsummering.fravær.tid"
                                                        values={{
                                                            timer,
                                                            minutter,
                                                        }}
                                                    />
                                                )}
                                            </List.Item>
                                        );
                                    })}
                                </List>
                            </FormSummary.Value>
                        </FormSummary.Answer>
                    )}
                </FormSummary.Answers>
            </FormSummary.Value>
        </FormSummary.Answer>
    );
};

export const ArbeidstidOppsummering = ({ data }: { data: Dto }) => {
    const { text } = useOppsummeringIntl();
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
                    <OppsummeringText id="oppsummering.fravær.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                {aktiveAnsatte.map((arbeidsgiver) => (
                    <ArbeidstidSvar
                        key={arbeidsgiver.organisasjonsnummer ?? arbeidsgiver.navn}
                        tittel={text('oppsummering.arbeid.arbeidsgiverTittel', {
                            navn: arbeidsgiver.navn,
                            organisasjonsnummer: arbeidsgiver.organisasjonsnummer,
                        })}
                        hvor={text('oppsummering.fravær.somAnsatt', {
                            navn: arbeidsgiver.navn,
                        })}
                        arbeidsforhold={arbeidsgiver.arbeidsforhold!}
                    />
                ))}
                {frilans?.arbeidsforhold && (
                    <ArbeidstidSvar
                        tittel={text('oppsummering.arbeid.frilans')}
                        hvor={text('oppsummering.fravær.somFrilanser')}
                        arbeidsforhold={frilans.arbeidsforhold}
                    />
                )}
                {selvstendigNæringsdrivende?.arbeidsforhold && (
                    <ArbeidstidSvar
                        tittel={text('oppsummering.arbeid.selvstendig')}
                        hvor={text('oppsummering.fravær.somSelvstendig')}
                        arbeidsforhold={selvstendigNæringsdrivende.arbeidsforhold}
                    />
                )}
            </FormSummary.Answers>
            <SummaryEditFooter stepId={SøknadStepId.ARBEIDSTID} />
        </FormSummary>
    );
};
