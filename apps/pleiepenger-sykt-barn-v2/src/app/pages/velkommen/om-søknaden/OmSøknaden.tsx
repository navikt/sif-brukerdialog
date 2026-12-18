import { AppText } from '@app/i18n';
import { getLenker } from '@app/lenker';
import { Accordion, Box, Heading, Link, List, VStack } from '@navikt/ds-react';

export const OmSøknaden = () => {
    const lenker = getLenker();

    return (
        <VStack gap="space-16">
            <Box>
                <Heading level="2" size="medium" spacing={true}>
                    <AppText id="page.velkommen.omSøknaden.tittel" />
                </Heading>
                <List>
                    <List.Item>
                        <AppText id="page.velkommen.omSøknaden.1" />
                    </List.Item>
                    <List.Item>
                        <AppText id="page.velkommen.omSøknaden.fremoverITid" />
                    </List.Item>
                    <List.Item>
                        <AppText id="page.velkommen.omSøknaden.2" />
                    </List.Item>
                    <List.Item>
                        <AppText id="page.velkommen.omSøknaden.3" />
                    </List.Item>
                </List>
            </Box>
            <Accordion data-color="accent">
                <Accordion.Item>
                    <Accordion.Header>
                        <AppText id="page.velkommen.omSøknaden.endringer.tittel" />
                    </Accordion.Header>
                    <Accordion.Content>
                        <p>
                            <AppText id="page.velkommen.omSøknaden.endringer.tekst.1.a" />{' '}
                            <Link href={lenker.endringsmelding} target="_blank" rel="noopener noreferrer">
                                <AppText id="page.velkommen.omSøknaden.endringer.tekst.1.b" />
                            </Link>
                            <AppText id="page.velkommen.omSøknaden.endringer.tekst.1.c" />
                        </p>
                        <p>
                            <AppText id="page.velkommen.omSøknaden.endringer.tekst.1.d" />
                        </p>
                        <p>
                            <AppText id="page.velkommen.omSøknaden.endringer.tekst.2.a" />{' '}
                            <Link href={lenker.navSkrivTilOss} target="_blank" rel="noopener noreferrer">
                                <AppText id="page.velkommen.omSøknaden.endringer.tekst.2.b" />
                            </Link>
                            <AppText id="page.velkommen.omSøknaden.endringer.tekst.2.c" />
                        </p>
                    </Accordion.Content>
                </Accordion.Item>
                <Accordion.Item>
                    <Accordion.Header>
                        <AppText id="page.velkommen.omSøknaden.4" />
                    </Accordion.Header>
                    <Accordion.Content>
                        <VStack gap="space-8" paddingBlock="space-8 space-0">
                            <div>
                                <Heading level="3" size="xsmall" spacing={true}>
                                    <AppText id="personopplysninger.1" />
                                </Heading>
                                <p>
                                    <AppText id="personopplysninger.2" />
                                </p>
                            </div>
                            <div>
                                <Heading level="3" size="xsmall">
                                    <AppText id="personopplysninger.3" />
                                </Heading>
                                <p>
                                    <AppText id="personopplysninger.4" />
                                </p>
                                <List>
                                    <List.Item>
                                        <AppText id="personopplysninger.4.1" />
                                    </List.Item>
                                    <List.Item>
                                        <AppText id="personopplysninger.4.2" />
                                    </List.Item>
                                    <List.Item>
                                        <AppText id="personopplysninger.4.3" />
                                    </List.Item>
                                    <List.Item>
                                        <AppText id="personopplysninger.4.4" />
                                    </List.Item>
                                    <List.Item>
                                        <AppText id="personopplysninger.4.5" />
                                    </List.Item>
                                    <List.Item>
                                        <AppText id="personopplysninger.4.6" />
                                    </List.Item>
                                </List>
                                <p>
                                    <AppText id="personopplysninger.4b" />
                                </p>
                            </div>
                            <div>
                                <AppText
                                    id="personopplysninger.5"
                                    values={{
                                        Lenke: (children: React.ReactNode) => (
                                            <Link
                                                href={lenker.navPersonvernerklaering}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                key="lenke">
                                                {children}
                                            </Link>
                                        ),
                                    }}
                                />
                            </div>
                        </VStack>
                    </Accordion.Content>
                </Accordion.Item>
            </Accordion>
        </VStack>
    );
};
