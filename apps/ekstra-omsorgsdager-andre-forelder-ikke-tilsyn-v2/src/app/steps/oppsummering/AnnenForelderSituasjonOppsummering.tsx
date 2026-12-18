import { AppText, useAppIntl } from '@app/i18n';
import type { SøknadApiData } from '@app/types/SoknadApiData';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { FormSummary } from '@navikt/ds-react';
import { useStepNavigation } from '@sif/soknad-app';
import { FritekstSvar, JaNeiSvar } from '@sif/soknad-ui/components';
import { dateFormatter } from '@sif/utils';

interface Props {
    annenForelder: SøknadApiData['annenForelder'];
}

export const AnnenForelderSituasjonOppsummering = ({ annenForelder }: Props) => {
    const { locale } = useAppIntl();
    const { navigateToStep } = useStepNavigation();
    const harUkjentSluttdato = annenForelder.periodeTilOgMed === undefined;

    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <AppText id="step.oppsummering.annenForelderensSituasjon.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="step.oppsummering.annenForelderensSituasjon.tittel" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <AppText id={`grunn.${annenForelder.situasjon}`} />
                    </FormSummary.Value>
                </FormSummary.Answer>
                {annenForelder.situasjonBeskrivelse && (
                    <FormSummary.Answer>
                        <FormSummary.Label>
                            <AppText id="step.oppsummering.annenForelderensSituasjon.beskrivelse" />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <FritekstSvar>{annenForelder.situasjonBeskrivelse}</FritekstSvar>
                        </FormSummary.Value>
                    </FormSummary.Answer>
                )}
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="step.oppsummering.annenForelderensSituasjon.periode.header" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        {dateFormatter.dateShortMonthYear(annenForelder.periodeFraOgMed, locale)} -{' '}
                        {harUkjentSluttdato ? (
                            <AppText id="step.oppsummering.annenForelderensSituasjon.VetIkkeHvorLengePerioden" />
                        ) : (
                            dateFormatter.dateShortMonthYear(annenForelder.periodeTilOgMed!, locale)
                        )}
                    </FormSummary.Value>
                </FormSummary.Answer>
                {harUkjentSluttdato && (
                    <FormSummary.Answer>
                        <FormSummary.Label>
                            <AppText id="step.oppsummering.annenForelderensSituasjon.erVarighetMerEnn6Maneder" />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <JaNeiSvar harSvartJa={annenForelder.periodeOver6Måneder === true} />
                        </FormSummary.Value>
                    </FormSummary.Answer>
                )}
            </FormSummary.Answers>
            <FormSummary.Footer>
                <FormSummary.EditLink
                    href="#"
                    onClick={(event) => {
                        event.preventDefault();
                        navigateToStep(SøknadStepId.ANNEN_FORELDERS_SITUASJON);
                    }}
                />
            </FormSummary.Footer>
        </FormSummary>
    );
};
