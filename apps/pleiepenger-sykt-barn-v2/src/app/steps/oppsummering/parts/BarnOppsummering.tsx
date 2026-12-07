import { AppText, useAppIntl } from '@app/i18n';
import type { OmBarnetSøknadsdata } from '@app/types/OmBarnetSoknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { VedleggSummaryList } from '@sif/soknad-ui/components';
import { dateFormatter, formatName } from '@sif/utils';

import { Answer, type Dto, Sitat, Summary } from './common';

interface Props {
    dto: Dto;
    omBarnet: OmBarnetSøknadsdata;
    manglendeVedleggIder: string[];
}

const RelasjonTilBarnet = ({ dto }: { dto: Dto }) => (
    <Answer label={<AppText id="oppsummeringSteg.barnet.relasjon" />}>
        {dto.barnRelasjon && dto.barnRelasjon !== 'ANNET' && (
            <AppText id={`oppsummeringSteg.barnet.relasjon.${dto.barnRelasjon}`} />
        )}
        {dto.barnRelasjon === 'ANNET' && (
            <>
                <AppText id="oppsummeringSteg.barnet.relasjonBeskrivelse" />
                <Sitat>{dto.barnRelasjonBeskrivelse}</Sitat>
            </>
        )}
    </Answer>
);

export const BarnOppsummering = ({ dto, omBarnet, manglendeVedleggIder }: Props) => {
    const { text } = useAppIntl();
    return (
        <Summary title={<AppText id="oppsummeringSteg.barnet.header" />} editStep={SøknadStepId.OPPLYSNINGER_OM_BARNET}>
            {omBarnet.type === 'registrertBarn' ? (
                <>
                    <Answer label={<AppText id="oppsummeringSteg.barnet.navn" />}>
                        {formatName(omBarnet.registrertBarn)}
                    </Answer>
                    <Answer label={<AppText id="oppsummeringSteg.barnet.fødselsdato" />}>
                        {dateFormatter.compact(omBarnet.registrertBarn.fødselsdato)}
                    </Answer>
                </>
            ) : (
                <>
                    {omBarnet.type === 'annetBarnUtenFnr' ? (
                        <Answer label={<AppText id="oppsummeringSteg.barnet.fødselsdato" />}>
                            {dateFormatter.compact(omBarnet.barnetsFødselsdato)}
                        </Answer>
                    ) : (
                        <Answer label={<AppText id="oppsummeringSteg.barnet.fnr" />}>
                            {omBarnet.barnetsFødselsnummer}
                        </Answer>
                    )}
                    <Answer label={<AppText id="oppsummeringSteg.barnet.navn" />}>{omBarnet.barnetsNavn}</Answer>
                    {omBarnet.type === 'annetBarnUtenFnr' && (
                        <Answer label={<AppText id="oppsummeringSteg.barnet.barnetHarIkkeFnr" />}>
                            <AppText id={`oppsummeringSteg.barnet.årsak.${omBarnet.årsakManglerIdentitetsnummer}`} />
                        </Answer>
                    )}
                    {omBarnet.type === 'annetBarnUtenFnr' &&
                        omBarnet.årsakManglerIdentitetsnummer === 'BARNET_BOR_I_UTLANDET' && (
                            <Answer label={<AppText id="oppsummeringSteg.barnet.fødselsattest" />}>
                                <div data-testid="oppsummering-omBarn-fødselsattest">
                                    <VedleggSummaryList
                                        vedlegg={omBarnet.fødselsattest}
                                        manglendeVedleggIder={manglendeVedleggIder}
                                        emptyListText={text('oppsummeringSteg.barnet.ingenFødselsattest')}
                                    />
                                </div>
                            </Answer>
                        )}
                    <RelasjonTilBarnet dto={dto} />
                </>
            )}
        </Summary>
    );
};
