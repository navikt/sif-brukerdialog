import { FormSummary, HStack, List } from '@navikt/ds-react';
import { FritekstSvar, JaNeiSvar } from '@sif/soknad-ui/components';
import { dateFormatter, dateRangeFormatter, type ISODate } from '@sif/utils';

import type { KursSøknadsdata } from '../../../types/Soknadsdata';
import { SøknadStepId } from '../../../types/SoknadStepId';
import { OppsummeringText, useOppsummeringIntl } from '../i18n';
import { SummaryEditFooter } from './SummaryEditFooter';

export const KursOppsummering = ({ kurs }: { kurs: KursSøknadsdata }) => {
    const { locale } = useOppsummeringIntl();
    const periodeModus = kurs.enkeltdagEllerPeriode === 'PERIODE';

    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <OppsummeringText id="oppsummering.kurs.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <OppsummeringText id="oppsummering.kurs.institusjon" />
                    </FormSummary.Label>
                    <FormSummary.Value>{kurs.kursholder}</FormSummary.Value>
                </FormSummary.Answer>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <OppsummeringText
                            id={periodeModus ? 'oppsummering.kurs.perioder' : 'oppsummering.kurs.enkeltdager'}
                        />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <List>
                            {periodeModus
                                ? kurs.kursperioder.map(({ id, fraOgMed, tilOgMed }) => (
                                      <List.Item key={id}>
                                          {dateRangeFormatter.getDateRangeText(
                                              {
                                                  from: fraOgMed as ISODate,
                                                  to: tilOgMed as ISODate,
                                              },
                                              locale,
                                              { compact: false },
                                          )}
                                      </List.Item>
                                  ))
                                : kurs.kursdager.map(({ id, dato }) => (
                                      <List.Item key={id}>{dateFormatter.full(dato as ISODate, locale)}</List.Item>
                                  ))}
                        </List>
                    </FormSummary.Value>
                </FormSummary.Answer>
                {periodeModus && (
                    <>
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <OppsummeringText
                                    id="oppsummering.kurs.reiserUtenfor"
                                    values={{ antallPerioder: kurs.kursperioder.length }}
                                />
                            </FormSummary.Label>
                            <FormSummary.Value>
                                <JaNeiSvar harSvartJa={kurs.reisedager.reiserUtenforKursdager} />
                            </FormSummary.Value>
                        </FormSummary.Answer>
                        {kurs.reisedager.reiserUtenforKursdager && (
                            <>
                                <FormSummary.Answer>
                                    <FormSummary.Label>
                                        <OppsummeringText id="oppsummering.kurs.reisedager" />
                                    </FormSummary.Label>
                                    <FormSummary.Value>
                                        <List>
                                            {kurs.reisedager.reisedager.map(({ id, dato }) => (
                                                <List.Item key={id}>
                                                    {dateFormatter.full(dato as ISODate, locale)}
                                                </List.Item>
                                            ))}
                                        </List>
                                    </FormSummary.Value>
                                </FormSummary.Answer>
                                <FormSummary.Answer>
                                    <FormSummary.Label>
                                        <OppsummeringText id="oppsummering.kurs.reiseårsak" />
                                    </FormSummary.Label>
                                    <FormSummary.Value>
                                        <FritekstSvar>{kurs.reisedager.reisedagerBeskrivelse}</FritekstSvar>
                                    </FormSummary.Value>
                                </FormSummary.Answer>
                            </>
                        )}
                        {kurs.ferieuttakIPerioden && (
                            <>
                                <FormSummary.Answer>
                                    <FormSummary.Label>
                                        <OppsummeringText id="oppsummering.kurs.ferie" />
                                    </FormSummary.Label>
                                    <FormSummary.Value>
                                        <JaNeiSvar harSvartJa={kurs.ferieuttakIPerioden.skalTaUtFerieIPerioden} />
                                    </FormSummary.Value>
                                </FormSummary.Answer>
                                {kurs.ferieuttakIPerioden.skalTaUtFerieIPerioden && (
                                    <FormSummary.Answer>
                                        <FormSummary.Label>
                                            <OppsummeringText id="oppsummering.kurs.ferieperioder" />
                                        </FormSummary.Label>
                                        <FormSummary.Value>
                                            <List>
                                                {kurs.ferieuttakIPerioden.ferieuttak.map(
                                                    ({ id, fraOgMed, tilOgMed }) => (
                                                        <List.Item key={id}>
                                                            {dateRangeFormatter.getDateRangeText(
                                                                {
                                                                    from: fraOgMed as ISODate,
                                                                    to: tilOgMed as ISODate,
                                                                },
                                                                locale,
                                                                { compact: false },
                                                            )}
                                                        </List.Item>
                                                    ),
                                                )}
                                            </List>
                                        </FormSummary.Value>
                                    </FormSummary.Answer>
                                )}
                            </>
                        )}
                        {kurs.utenlandsoppholdIPerioden && (
                            <>
                                <FormSummary.Answer>
                                    <FormSummary.Label>
                                        <OppsummeringText id="oppsummering.kurs.utenlandsopphold" />
                                    </FormSummary.Label>
                                    <FormSummary.Value>
                                        <JaNeiSvar
                                            harSvartJa={
                                                kurs.utenlandsoppholdIPerioden.skalOppholdeSegIUtlandetIPerioden
                                            }
                                        />
                                    </FormSummary.Value>
                                </FormSummary.Answer>
                                {kurs.utenlandsoppholdIPerioden.skalOppholdeSegIUtlandetIPerioden && (
                                    <FormSummary.Answer>
                                        <FormSummary.Label>
                                            <OppsummeringText id="oppsummering.kurs.utenlandsoppholdListe" />
                                        </FormSummary.Label>
                                        <FormSummary.Value>
                                            <List>
                                                {kurs.utenlandsoppholdIPerioden.utenlandsopphold.map(
                                                    ({ fraOgMed, tilOgMed, landkode, landnavn }) => (
                                                        <List.Item key={`${landkode}-${fraOgMed}`}>
                                                            <HStack gap="space-8">
                                                                <span>
                                                                    {dateRangeFormatter.getDateRangeText(
                                                                        {
                                                                            from: fraOgMed as ISODate,
                                                                            to: tilOgMed as ISODate,
                                                                        },
                                                                        locale,
                                                                        {
                                                                            compact: false,
                                                                        },
                                                                    )}
                                                                    :
                                                                </span>
                                                                <span>{landnavn}</span>
                                                            </HStack>
                                                        </List.Item>
                                                    ),
                                                )}
                                            </List>
                                        </FormSummary.Value>
                                    </FormSummary.Answer>
                                )}
                            </>
                        )}
                    </>
                )}
            </FormSummary.Answers>
            <SummaryEditFooter stepId={SøknadStepId.KURS} />
        </FormSummary>
    );
};
