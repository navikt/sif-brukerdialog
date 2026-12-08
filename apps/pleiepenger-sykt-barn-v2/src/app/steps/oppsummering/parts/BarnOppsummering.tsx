import { AppText, useAppIntl } from '@app/i18n';
import type { OmBarnetSøknadsdata } from '@app/types/OmBarnetSoknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import type { SøknadDTO } from '@app/utils/soknadsdataToSoknadDTO';
import { FormSummary } from '@navikt/ds-react';
import { useStepNavigation } from '@sif/soknad-app';
import { FritekstSvar, VedleggSummaryList } from '@sif/soknad-ui/components';
import { dateFormatter, formatName } from '@sif/utils';

interface Props {
    dto: SøknadDTO;
    omBarnet: OmBarnetSøknadsdata;
    manglendeVedleggIder: string[];
}

const RelasjonTilBarnet = ({ dto }: { dto: SøknadDTO }) => (
    <FormSummary.Answer>
        <FormSummary.Label>
            <AppText id="oppsummeringSteg.barnet.relasjon" />
        </FormSummary.Label>
        <FormSummary.Value>
            {dto.barnRelasjon && dto.barnRelasjon !== 'ANNET' && (
                <AppText id={`oppsummeringSteg.barnet.relasjon.${dto.barnRelasjon}`} />
            )}
            {dto.barnRelasjon === 'ANNET' && (
                <>
                    <AppText id="oppsummeringSteg.barnet.relasjonBeskrivelse" />
                    <FritekstSvar>{dto.barnRelasjonBeskrivelse}</FritekstSvar>
                </>
            )}
        </FormSummary.Value>
    </FormSummary.Answer>
);

export const BarnOppsummering = ({ dto, omBarnet, manglendeVedleggIder }: Props) => {
    const { navigateToStep } = useStepNavigation();
    const { text } = useAppIntl();
    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <AppText id="oppsummeringSteg.barnet.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                {omBarnet.type === 'registrertBarn' ? (
                    <>
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.barnet.navn" />
                            </FormSummary.Label>
                            <FormSummary.Value>{formatName(omBarnet.registrertBarn)}</FormSummary.Value>
                        </FormSummary.Answer>
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.barnet.fødselsdato" />
                            </FormSummary.Label>
                            <FormSummary.Value>
                                {dateFormatter.compact(omBarnet.registrertBarn.fødselsdato)}
                            </FormSummary.Value>
                        </FormSummary.Answer>
                    </>
                ) : (
                    <>
                        {omBarnet.type === 'annetBarnUtenFnr' ? (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barnet.fødselsdato" />
                                </FormSummary.Label>
                                <FormSummary.Value>
                                    {dateFormatter.compact(omBarnet.barnetsFødselsdato)}
                                </FormSummary.Value>
                            </FormSummary.Answer>
                        ) : (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barnet.fnr" />
                                </FormSummary.Label>
                                <FormSummary.Value>{omBarnet.barnetsFødselsnummer}</FormSummary.Value>
                            </FormSummary.Answer>
                        )}
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.barnet.navn" />
                            </FormSummary.Label>
                            <FormSummary.Value>{omBarnet.barnetsNavn}</FormSummary.Value>
                        </FormSummary.Answer>
                        {omBarnet.type === 'annetBarnUtenFnr' && (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barnet.barnetHarIkkeFnr" />
                                </FormSummary.Label>
                                <FormSummary.Value>
                                    <AppText
                                        id={`oppsummeringSteg.barnet.årsak.${omBarnet.årsakManglerIdentitetsnummer}`}
                                    />
                                </FormSummary.Value>
                            </FormSummary.Answer>
                        )}
                        {omBarnet.type === 'annetBarnUtenFnr' &&
                            omBarnet.årsakManglerIdentitetsnummer === 'BARNET_BOR_I_UTLANDET' && (
                                <FormSummary.Answer>
                                    <FormSummary.Label>
                                        <AppText id="oppsummeringSteg.barnet.fødselsattest" />
                                    </FormSummary.Label>
                                    <FormSummary.Value>
                                        <div data-testid="oppsummering-omBarn-fødselsattest">
                                            <VedleggSummaryList
                                                vedlegg={omBarnet.fødselsattest}
                                                manglendeVedleggIder={manglendeVedleggIder}
                                                emptyListText={text('oppsummeringSteg.barnet.ingenFødselsattest')}
                                            />
                                        </div>
                                    </FormSummary.Value>
                                </FormSummary.Answer>
                            )}
                        <RelasjonTilBarnet dto={dto} />
                    </>
                )}
            </FormSummary.Answers>
            <FormSummary.Footer>
                <FormSummary.EditLink
                    href="#"
                    onClick={(evt) => {
                        evt.preventDefault();
                        navigateToStep(SøknadStepId.OPPLYSNINGER_OM_BARNET);
                    }}
                />
            </FormSummary.Footer>
        </FormSummary>
    );
};
