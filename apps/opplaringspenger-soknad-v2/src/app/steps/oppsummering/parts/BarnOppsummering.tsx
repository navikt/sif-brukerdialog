import { AppText, useAppIntl } from '@app/i18n';
import { FormSummary } from '@navikt/ds-react';
import type { PersistedVedlegg } from '@sif/soknad-forms';
import { FødselsnummerSvar, FritekstSvar, VedleggSummaryList } from '@sif/soknad-ui/components';
import { dateFormatter } from '@sif/utils';

import type { SøknadApiData } from '../../../types/SoknadApiData';
import { SøknadStepId } from '../../../types/SoknadStepId';
import { SummaryEditFooter } from './SummaryEditFooter';

interface Props {
    barn: SøknadApiData['barn'];
    /** Fra søknadsdata, fordi DTO bare har URL-ene og lenkelista trenger navn og størrelse. */
    fødselsattester: PersistedVedlegg[];
    manglendeVedleggIder: string[];
}

export const BarnOppsummering = ({ barn, fødselsattester, manglendeVedleggIder }: Props) => {
    const { locale } = useAppIntl();
    const erRegistrertBarn = barn.aktørId !== undefined;

    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <AppText id="oppsummeringSteg.barn.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                {erRegistrertBarn ? (
                    <>
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.barn.navn" />
                            </FormSummary.Label>
                            <FormSummary.Value>{barn.navn}</FormSummary.Value>
                        </FormSummary.Answer>
                        {barn.fødselsdato && (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barn.fødselsdato" />
                                </FormSummary.Label>
                                <FormSummary.Value>{dateFormatter.full(barn.fødselsdato, locale)}</FormSummary.Value>
                            </FormSummary.Answer>
                        )}
                    </>
                ) : (
                    <>
                        {barn.fødselsdato && (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barn.fødselsdato" />
                                </FormSummary.Label>
                                <FormSummary.Value>{dateFormatter.full(barn.fødselsdato, locale)}</FormSummary.Value>
                            </FormSummary.Answer>
                        )}
                        {barn.norskIdentifikator && (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barn.fnr" />
                                </FormSummary.Label>
                                <FormSummary.Value>
                                    <FødselsnummerSvar fødselsnummer={barn.norskIdentifikator} />
                                </FormSummary.Value>
                            </FormSummary.Answer>
                        )}
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.barn.navn" />
                            </FormSummary.Label>
                            <FormSummary.Value>{barn.navn}</FormSummary.Value>
                        </FormSummary.Answer>
                        {barn.årsakManglerIdentitetsnummer && (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barn.utenFnr" />
                                </FormSummary.Label>
                                <FormSummary.Value>
                                    <AppText id={`oppsummeringSteg.barn.årsak.${barn.årsakManglerIdentitetsnummer}`} />
                                </FormSummary.Value>
                            </FormSummary.Answer>
                        )}
                        {barn.årsakManglerIdentitetsnummer === 'BARNET_BOR_I_UTLANDET' && (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barn.fødselsattest" />
                                </FormSummary.Label>
                                <FormSummary.Value>
                                    {fødselsattester.length === 0 ? (
                                        <AppText id="oppsummeringSteg.barn.ingenFødselsattest" />
                                    ) : (
                                        <VedleggSummaryList
                                            vedlegg={fødselsattester}
                                            manglendeVedleggIder={manglendeVedleggIder}
                                        />
                                    )}
                                </FormSummary.Value>
                            </FormSummary.Answer>
                        )}
                        {barn.relasjonTilBarnet && (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barn.relasjon" />
                                </FormSummary.Label>
                                <FormSummary.Value>
                                    <AppText id={`oppsummeringSteg.barn.relasjon.${barn.relasjonTilBarnet}`} />
                                    {barn.relasjonTilBarnet === 'ANNET' && (
                                        <FritekstSvar>{barn.relasjonTilBarnetBeskrivelse}</FritekstSvar>
                                    )}
                                </FormSummary.Value>
                            </FormSummary.Answer>
                        )}
                    </>
                )}
            </FormSummary.Answers>
            <SummaryEditFooter stepId={SøknadStepId.OM_BARNET} />
        </FormSummary>
    );
};
