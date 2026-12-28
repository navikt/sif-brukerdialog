import { AppText, useAppIntl } from '@app/i18n';
import { FormSummary } from '@navikt/ds-react';
import type { PersistedVedlegg } from '@sif/soknad-forms';
import { FødselsnummerSvar, FritekstSvar, VedleggSummaryList } from '@sif/soknad-ui/components';
import { dateFormatter, type ISODate } from '@sif/utils';

import type { OmBarnetSøknadsdata } from '../../../types/Soknadsdata';
import { SøknadStepId } from '../../../types/SoknadStepId';
import { SummaryEditFooter } from './SummaryEditFooter';

interface Props {
    barn: OmBarnetSøknadsdata;
    manglendeVedleggIder: string[];
}

export const BarnOppsummering = ({ barn, manglendeVedleggIder }: Props) => {
    const { locale } = useAppIntl();
    const fødselsattester: PersistedVedlegg[] = barn.type === 'annetBarnUtenFnr' ? barn.fødselsattest : [];

    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <AppText id="oppsummeringSteg.barn.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                {barn.type === 'registrerteBarn' ? (
                    <>
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.barn.navn" />
                            </FormSummary.Label>
                            <FormSummary.Value>
                                {[
                                    barn.registrertBarn.fornavn,
                                    barn.registrertBarn.mellomnavn,
                                    barn.registrertBarn.etternavn,
                                ]
                                    .filter(Boolean)
                                    .join(' ')}
                            </FormSummary.Value>
                        </FormSummary.Answer>
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.barn.fødselsdato" />
                            </FormSummary.Label>
                            <FormSummary.Value>
                                {dateFormatter.full(barn.registrertBarn.fødselsdato as ISODate, locale)}
                            </FormSummary.Value>
                        </FormSummary.Answer>
                    </>
                ) : (
                    <>
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.barn.fødselsdato" />
                            </FormSummary.Label>
                            <FormSummary.Value>
                                {dateFormatter.full(barn.barnetsFødselsdato as ISODate, locale)}
                            </FormSummary.Value>
                        </FormSummary.Answer>
                        {barn.type === 'annetBarn' && (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barn.fnr" />
                                </FormSummary.Label>
                                <FormSummary.Value>
                                    <FødselsnummerSvar fødselsnummer={barn.barnetsFødselsnummer} />
                                </FormSummary.Value>
                            </FormSummary.Answer>
                        )}
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.barn.navn" />
                            </FormSummary.Label>
                            <FormSummary.Value>{barn.barnetsNavn}</FormSummary.Value>
                        </FormSummary.Answer>
                        {barn.type === 'annetBarnUtenFnr' && (
                            <>
                                <FormSummary.Answer>
                                    <FormSummary.Label>
                                        <AppText id="oppsummeringSteg.barn.utenFnr" />
                                    </FormSummary.Label>
                                    <FormSummary.Value>
                                        <AppText
                                            id={`oppsummeringSteg.barn.årsak.${barn.årsakManglerIdentitetsnummer}`}
                                        />
                                    </FormSummary.Value>
                                </FormSummary.Answer>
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
                            </>
                        )}
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.barn.relasjon" />
                            </FormSummary.Label>
                            <FormSummary.Value>
                                {barn.relasjonTilBarnet === 'ANNET' ? (
                                    <>
                                        <AppText id="oppsummeringSteg.barn.relasjon.ANNET" />
                                        <FritekstSvar>{barn.relasjonTilBarnetBeskrivelse}</FritekstSvar>
                                    </>
                                ) : (
                                    <AppText id={`oppsummeringSteg.barn.relasjon.${barn.relasjonTilBarnet}`} />
                                )}
                            </FormSummary.Value>
                        </FormSummary.Answer>
                    </>
                )}
            </FormSummary.Answers>
            <SummaryEditFooter stepId={SøknadStepId.OM_BARNET} />
        </FormSummary>
    );
};
