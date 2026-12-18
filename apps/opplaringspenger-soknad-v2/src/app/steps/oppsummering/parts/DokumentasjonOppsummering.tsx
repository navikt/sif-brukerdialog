import { AppText } from '@app/i18n';
import { FormSummary, List } from '@navikt/ds-react';
import type { PersistedVedlegg } from '@sif/soknad-forms';
import { JaNeiSvar, VedleggSummaryList } from '@sif/soknad-ui/components';

import type { SøknadApiData } from '../../../types/SoknadApiData';
import type { LegeerklæringSøknadsdata } from '../../../types/Soknadsdata';
import { SøknadStepId } from '../../../types/SoknadStepId';
import { OppsummeringText } from '../i18n';
import { SummaryEditFooter } from './SummaryEditFooter';

interface Props {
    data: Omit<SøknadApiData, 'harBekreftetOpplysninger'>;
    dokumentasjon: LegeerklæringSøknadsdata;
    manglendeVedleggIder: string[];
}

export const DokumentasjonOppsummering = ({ data, dokumentasjon, manglendeVedleggIder }: Props) => {
    const vedlegg: PersistedVedlegg[] = dokumentasjon.vedlegg;
    const ettersending = data.ettersendingAvVedlegg;
    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <OppsummeringText id="oppsummering.dokumentasjon.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <OppsummeringText id="oppsummering.dokumentasjon.lastetOpp" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        {vedlegg.length === 0 ? (
                            <OppsummeringText id="oppsummering.dokumentasjon.ingen" />
                        ) : (
                            <VedleggSummaryList vedlegg={vedlegg} manglendeVedleggIder={manglendeVedleggIder} />
                        )}
                    </FormSummary.Value>
                </FormSummary.Answer>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <OppsummeringText id="oppsummering.dokumentasjon.ettersende" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <JaNeiSvar harSvartJa={ettersending?.skalEttersendeVedlegg ?? false} />
                    </FormSummary.Value>
                </FormSummary.Answer>
                {ettersending?.skalEttersendeVedlegg && (
                    <FormSummary.Answer>
                        <FormSummary.Label>
                            <OppsummeringText id="oppsummering.dokumentasjon.ettersendes" />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <List>
                                {ettersending.vedleggSomSkalEttersendes?.map((vedleggType, index) => (
                                    <List.Item key={`${vedleggType}-${index}`}>
                                        <AppText id={`vedleggType.${vedleggType}`} />
                                    </List.Item>
                                ))}
                            </List>
                        </FormSummary.Value>
                    </FormSummary.Answer>
                )}
            </FormSummary.Answers>
            <SummaryEditFooter stepId={SøknadStepId.LEGEERKLÆRING} />
        </FormSummary>
    );
};
