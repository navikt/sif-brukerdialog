import { AppText, useAppIntl } from '@app/i18n';
import { FormSummary, HStack, List } from '@navikt/ds-react';
import { FritekstSvar, JaNeiSvar } from '@sif/soknad-ui/components';
import { capsFirstCharacter, dateFormatter, dateRangeFormatter, type ISODate } from '@sif/utils';

import type { SøknadApiData } from '../../../types/SoknadApiData';
import { SøknadStepId } from '../../../types/SoknadStepId';
import { SummaryEditFooter } from './SummaryEditFooter';

interface Props {
    data: Pick<SøknadApiData, 'kurs' | 'ferieuttakIPerioden' | 'utenlandsoppholdIPerioden'>;
}

export const KursOppsummering = ({ data: { kurs, ferieuttakIPerioden, utenlandsoppholdIPerioden } }: Props) => {
    const { locale } = useAppIntl();
    const kursperioder = kurs.kursperioder ?? [];
    const kursdager = kurs.kursdager ?? [];
    const periodeModus = kurs.enkeltdagEllerPeriode === 'PERIODE';

    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <AppText id="oppsummeringSteg.kurs.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="oppsummeringSteg.kurs.institusjon" />
                    </FormSummary.Label>
                    <FormSummary.Value>{kurs.kursholder.navn}</FormSummary.Value>
                </FormSummary.Answer>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText
                            id={periodeModus ? 'oppsummeringSteg.kurs.perioder' : 'oppsummeringSteg.kurs.enkeltdager'}
                        />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <List>
                            {periodeModus
                                ? kursperioder.map((periode) => {
                                      const [from, to] = periode.split('/') as [ISODate, ISODate];
                                      return (
                                          <List.Item key={periode}>
                                              {dateRangeFormatter.getDateRangeText({ from, to }, locale, {
                                                  compact: false,
                                              })}
                                          </List.Item>
                                      );
                                  })
                                : kursdager.map(({ dato }) => (
                                      <List.Item key={dato}>{dateFormatter.full(dato, locale)}</List.Item>
                                  ))}
                        </List>
                    </FormSummary.Value>
                </FormSummary.Answer>
                {kurs.reise && (
                    <FormSummary.Answer>
                        <FormSummary.Label>
                            <AppText
                                id="steg.kurs.reiserUtenforKursdager.label"
                                values={{ antallPerioder: kursperioder.length }}
                            />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <JaNeiSvar harSvartJa={kurs.reise.reiserUtenforKursdager} />
                        </FormSummary.Value>
                    </FormSummary.Answer>
                )}
                {kurs.reise?.reiserUtenforKursdager && (
                    <>
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.kurs.reisedager" />
                            </FormSummary.Label>
                            <FormSummary.Value>
                                <List>
                                    {(kurs.reise.reisedager ?? []).map((dato) => (
                                        <List.Item key={dato}>
                                            {capsFirstCharacter(dateFormatter.full(dato, locale))}
                                        </List.Item>
                                    ))}
                                </List>
                            </FormSummary.Value>
                        </FormSummary.Answer>
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.kurs.reiseårsak" />
                            </FormSummary.Label>
                            <FormSummary.Value>
                                <FritekstSvar>{kurs.reise.reisedagerBeskrivelse}</FritekstSvar>
                            </FormSummary.Value>
                        </FormSummary.Answer>
                    </>
                )}
                {ferieuttakIPerioden && (
                    <>
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.kurs.ferie" />
                            </FormSummary.Label>
                            <FormSummary.Value>
                                <JaNeiSvar harSvartJa={ferieuttakIPerioden.skalTaUtFerieIPerioden} />
                            </FormSummary.Value>
                        </FormSummary.Answer>
                        {ferieuttakIPerioden.ferieuttak.length > 0 && (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.kurs.ferieperioder" />
                                </FormSummary.Label>
                                <FormSummary.Value>
                                    <List>
                                        {ferieuttakIPerioden.ferieuttak.map(({ fraOgMed, tilOgMed }) => (
                                            <List.Item key={fraOgMed}>
                                                {dateFormatter.full(fraOgMed, locale)} -{' '}
                                                {dateFormatter.full(tilOgMed, locale)}
                                            </List.Item>
                                        ))}
                                    </List>
                                </FormSummary.Value>
                            </FormSummary.Answer>
                        )}
                    </>
                )}
                {utenlandsoppholdIPerioden && (
                    <>
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.kurs.utenlandsopphold" />
                            </FormSummary.Label>
                            <FormSummary.Value>
                                <JaNeiSvar harSvartJa={utenlandsoppholdIPerioden.skalOppholdeSegIUtlandetIPerioden} />
                            </FormSummary.Value>
                        </FormSummary.Answer>
                        {utenlandsoppholdIPerioden.opphold.length > 0 && (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.kurs.utenlandsoppholdListe" />
                                </FormSummary.Label>
                                <FormSummary.Value>
                                    <List>
                                        {utenlandsoppholdIPerioden.opphold.map(
                                            ({ fraOgMed, tilOgMed, landkode, landnavn }) => (
                                                <List.Item key={`${landkode}-${fraOgMed}`}>
                                                    <HStack gap="space-8">
                                                        <span>
                                                            {dateFormatter.full(fraOgMed, locale)} -{' '}
                                                            {dateFormatter.full(tilOgMed, locale)}:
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
            </FormSummary.Answers>
            <SummaryEditFooter stepId={SøknadStepId.KURS} />
        </FormSummary>
    );
};
