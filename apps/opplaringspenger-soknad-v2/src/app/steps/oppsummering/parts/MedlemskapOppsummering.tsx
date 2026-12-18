import { FormSummary, HStack, List } from '@navikt/ds-react';
import type { opplaeringspenger } from '@sif/k9-brukerdialog-prosessering-api';
import { JaNeiSvar } from '@sif/soknad-ui/components';
import { dateFormatter } from '@sif/utils';

import { SøknadStepId } from '../../../types/SoknadStepId';
import { OppsummeringText, useOppsummeringIntl } from '../i18n';
import { SummaryEditFooter } from './SummaryEditFooter';

export const MedlemskapOppsummering = ({ medlemskap }: { medlemskap: opplaeringspenger.Medlemskap }) => {
    const { locale } = useOppsummeringIntl();
    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <OppsummeringText id="oppsummering.medlemskap.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <OppsummeringText id="oppsummering.medlemskap.siste12" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <JaNeiSvar harSvartJa={medlemskap.harBoddIUtlandetSiste12Mnd} />
                    </FormSummary.Value>
                </FormSummary.Answer>
                {medlemskap.harBoddIUtlandetSiste12Mnd && medlemskap.utenlandsoppholdSiste12Mnd.length > 0 && (
                    <FormSummary.Answer>
                        <FormSummary.Label>
                            <OppsummeringText id="oppsummering.medlemskap.siste12Liste" />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <List>
                                {medlemskap.utenlandsoppholdSiste12Mnd.map(
                                    ({ fraOgMed, tilOgMed, landkode, landnavn }) => (
                                        <List.Item key={`${landkode}-${fraOgMed}`}>
                                            <HStack gap="space-8">
                                                <span>
                                                    {dateFormatter.full(fraOgMed, locale)} -{' '}
                                                    {dateFormatter.full(tilOgMed, locale)}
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
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <OppsummeringText id="oppsummering.medlemskap.neste12" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <JaNeiSvar harSvartJa={medlemskap.skalBoIUtlandetNeste12Mnd} />
                    </FormSummary.Value>
                </FormSummary.Answer>
                {medlemskap.skalBoIUtlandetNeste12Mnd && medlemskap.utenlandsoppholdNeste12Mnd.length > 0 && (
                    <FormSummary.Answer>
                        <FormSummary.Label>
                            <OppsummeringText id="oppsummering.medlemskap.neste12Liste" />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <List>
                                {medlemskap.utenlandsoppholdNeste12Mnd.map(
                                    ({ fraOgMed, tilOgMed, landkode, landnavn }) => (
                                        <List.Item key={`${landkode}-${fraOgMed}`}>
                                            <HStack gap="space-8">
                                                <span>
                                                    {dateFormatter.full(fraOgMed, locale)} -{' '}
                                                    {dateFormatter.full(tilOgMed, locale)}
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
            </FormSummary.Answers>
            <SummaryEditFooter stepId={SøknadStepId.MEDLEMSKAP} />
        </FormSummary>
    );
};
