import { AppText } from '@app/i18n';
import type { SøknadApiData } from '@app/types/SoknadApiData';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { FormSummary } from '@navikt/ds-react';
import { useStepNavigation } from '@sif/soknad-app';

interface Props {
    annenForelder: SøknadApiData['annenForelder'];
}

export const AnnenForelderOppsummering = ({ annenForelder }: Props) => {
    const { navigateToStep } = useStepNavigation();

    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <AppText id="step.oppsummering.annenForelder.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="step.oppsummering.annenForelder.navn" />
                    </FormSummary.Label>
                    <FormSummary.Value>{annenForelder.navn}</FormSummary.Value>
                </FormSummary.Answer>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="step.oppsummering.annenForelder.fnr" />
                    </FormSummary.Label>
                    <FormSummary.Value>{annenForelder.fnr}</FormSummary.Value>
                </FormSummary.Answer>
            </FormSummary.Answers>
            <FormSummary.Footer>
                <FormSummary.EditLink
                    href="#"
                    onClick={(event) => {
                        event.preventDefault();
                        navigateToStep(SøknadStepId.OM_ANNEN_FORELDER);
                    }}
                />
            </FormSummary.Footer>
        </FormSummary>
    );
};
