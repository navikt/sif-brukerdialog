import { AppText } from '@app/i18n';
import type { SøknadApiData } from '@app/types/SoknadApiData';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { FormSummary, List } from '@navikt/ds-react';
import { useStepNavigation } from '@sif/soknad-app';

interface Props {
    barn: SøknadApiData['barn'];
}

export const BarnOppsummering = ({ barn }: Props) => {
    const { navigateToStep } = useStepNavigation();

    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <AppText id="step.oppsummering.omBarna.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="step.oppsummering.omBarna.barn" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <List>
                            {barn.map((barnet, index) => (
                                <List.Item key={barnet.aktørId ?? barnet.norskIdentifikator ?? index}>
                                    {barnet.navn}
                                    {barnet.norskIdentifikator && (
                                        <AppText
                                            id="step.oppsummering.omBarna.listItem"
                                            values={{ identitetsnummer: barnet.norskIdentifikator }}
                                        />
                                    )}
                                </List.Item>
                            ))}
                        </List>
                    </FormSummary.Value>
                </FormSummary.Answer>
            </FormSummary.Answers>
            <FormSummary.Footer>
                <FormSummary.EditLink
                    href="#"
                    onClick={(event) => {
                        event.preventDefault();
                        navigateToStep(SøknadStepId.OM_BARNA);
                    }}
                />
            </FormSummary.Footer>
        </FormSummary>
    );
};
