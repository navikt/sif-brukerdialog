import { AppText, useAppIntl } from '@app/i18n';
import { getLenker } from '@app/lenker';
import { Søknadsdata } from '@app/types/Soknadsdata';
import { BodyLong, Box, Heading, Link, List, VStack } from '@navikt/ds-react';
import { useSøknadsdata } from '@sif/soknad-app';
import { Kvittering, SifInfoCard } from '@sif/soknad-ui/components';
import { ApplicationPage } from '@sif/soknad-ui/pages';
import { Skyra, SkyraSlug } from '@sif/surveys';

import { harArbeidsgivereMedFravær } from './kvitteringUtils';

export const KvitteringPage = () => {
    const søknadsdata = useSøknadsdata<Søknadsdata>();
    return <KvitteringPageContent visArbeidsgiverinfo={harArbeidsgivereMedFravær(søknadsdata)} />;
};

export const KvitteringPageContent = ({ visArbeidsgiverinfo }: { visArbeidsgiverinfo: boolean }) => {
    const { text } = useAppIntl();

    return (
        <ApplicationPage
            documentTitle={text('page.kvittering.sidetittel')}
            applicationTitle={text('application.title')}>
            <VStack gap="space-24">
                <Kvittering infoTittel={text('page.kvittering.tittel')}>
                    {visArbeidsgiverinfo && (
                        <SifInfoCard>
                            <VStack gap="space-8">
                                <BodyLong>
                                    <AppText id="page.kvittering.arbeidsgivere.info.tittel" />
                                </BodyLong>
                                <List>
                                    <List.Item>
                                        <AppText id="page.kvittering.arbeidsgivere.info.item.1" />
                                    </List.Item>
                                    <List.Item>
                                        <AppText id="page.kvittering.arbeidsgivere.info.item.2" />
                                    </List.Item>
                                </List>
                            </VStack>
                        </SifInfoCard>
                    )}
                    <VStack gap="space-16">
                        <Heading level="2" size="medium">
                            <AppText id="page.kvittering.dinePP.info.tittel" />
                        </Heading>
                        <BodyLong>
                            <AppText id="page.kvittering.dinePP.info.1" />
                        </BodyLong>

                        <List>
                            {visArbeidsgiverinfo && (
                                <List.Item>
                                    <AppText id="page.kvittering.dinePP.list.item.1" />
                                </List.Item>
                            )}
                            <List.Item>
                                <AppText id="page.kvittering.dinePP.list.item.2" />
                            </List.Item>
                            <List.Item>
                                <AppText id="page.kvittering.dinePP.list.item.3" />
                            </List.Item>
                            <List.Item>
                                <AppText id="page.kvittering.dinePP.list.item.4" />
                            </List.Item>
                        </List>
                        <Box marginBlock="space-12 space-0">
                            <BodyLong>
                                <Link href={getLenker().pleiepengerInnsyn} target="_blank" rel="noopener noreferrer">
                                    <AppText id="page.kvittering.dinePP.lenke" />
                                </Link>
                            </BodyLong>
                        </Box>
                    </VStack>
                </Kvittering>
                <Skyra slug={SkyraSlug.pleiepenger_sykt_barn} />
            </VStack>
        </ApplicationPage>
    );
};
