import { AppText } from '@app/i18n';
import type { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { FormSummary } from '@navikt/ds-react';
import { useStepNavigation } from '@sif/soknad-app';
import { FritekstSvar, JaNeiSvar } from '@sif/soknad-ui/components';

export const NattevåkOgBeredskapOppsummering = ({ søknadsdata }: { søknadsdata: Søknadsdata }) => {
    const { navigateToStep } = useStepNavigation();
    const data = søknadsdata[SøknadStepId.NATTEVÅK_OG_BEREDSKAP];
    if (!data?.nattevåk || !data.beredskap) {
        return null;
    }
    const { nattevåk, beredskap } = data;
    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <AppText id="oppsummeringSteg.nattevåk.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="steg.nattevåkOgBeredskap.nattevåk.spm" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <JaNeiSvar harSvartJa={nattevåk.harNattevåk} />
                    </FormSummary.Value>
                </FormSummary.Answer>
                {nattevåk.harNattevåk && nattevåk.tilleggsinformasjon && (
                    <FormSummary.Answer>
                        <FormSummary.Label>
                            <AppText id="oppsummeringSteg.nattevåk.beskrivelse" />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <FritekstSvar>
                                <div data-testid="oppsummering-nattevåk-tilleggsinformasjon">
                                    {nattevåk.tilleggsinformasjon}
                                </div>
                            </FritekstSvar>
                        </FormSummary.Value>
                    </FormSummary.Answer>
                )}
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="steg.nattevåkOgBeredskap.beredskap.spm" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <JaNeiSvar harSvartJa={beredskap.beredskap} />
                    </FormSummary.Value>
                </FormSummary.Answer>
                {beredskap.beredskap && beredskap.tilleggsinformasjon && (
                    <FormSummary.Answer>
                        <FormSummary.Label>
                            <AppText id="oppsummeringSteg.beredskap.beskrivelse" />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <FritekstSvar>
                                <div data-testid="oppsummering-beredskap-tilleggsinformasjon">
                                    {beredskap.tilleggsinformasjon}
                                </div>
                            </FritekstSvar>
                        </FormSummary.Value>
                    </FormSummary.Answer>
                )}
            </FormSummary.Answers>
            <FormSummary.Footer>
                <FormSummary.EditLink
                    href="#"
                    onClick={(evt) => {
                        evt.preventDefault();
                        navigateToStep(SøknadStepId.NATTEVÅK_OG_BEREDSKAP);
                    }}
                />
            </FormSummary.Footer>
        </FormSummary>
    );
};
