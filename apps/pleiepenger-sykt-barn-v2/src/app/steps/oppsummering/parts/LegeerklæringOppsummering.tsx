import { AppText } from '@app/i18n';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { FormSummary } from '@navikt/ds-react';
import { useStepNavigation } from '@sif/soknad-app';
import type { PersistedVedlegg } from '@sif/soknad-forms';
import { VedleggSummaryList } from '@sif/soknad-ui/components';

interface Props {
    vedlegg: PersistedVedlegg[];
    manglendeVedleggIder: string[];
}

export const LegeerklæringOppsummering = ({ vedlegg, manglendeVedleggIder }: Props) => {
    const { navigateToStep } = useStepNavigation();
    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <AppText id="oppsummeringSteg.legeerklæring.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="oppsummeringSteg.vedlegg.lastetOpp" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <VedleggSummaryList vedlegg={vedlegg} manglendeVedleggIder={manglendeVedleggIder} />
                    </FormSummary.Value>
                </FormSummary.Answer>
            </FormSummary.Answers>
            <FormSummary.Footer>
                <FormSummary.EditLink
                    href="#"
                    onClick={(evt) => {
                        evt.preventDefault();
                        navigateToStep(SøknadStepId.LEGEERKLÆRING);
                    }}
                />
            </FormSummary.Footer>
        </FormSummary>
    );
};
