import { BodyShort, Box, Heading, HGrid, Link, List, Page, VStack } from '@navikt/ds-react';
import { ReactNode } from 'react';

import { useSifSoknadUiIntl } from '../../i18n';

interface Props {
    preTitle?: string;
    title?: string;
    feilId?: string;
    children?: ReactNode;
}

export const FallbackErrorPage = ({ preTitle, title, feilId }: Props) => {
    const { text } = useSifSoknadUiIntl();

    return (
        <Page>
            <Page.Block as="main" width="xl" gutters>
                <Box paddingBlock="space-80 space-32">
                    <HGrid columns="minmax(auto,600px)" gap="space-64" data-aksel-template="500-v3">
                        <VStack gap="space-48" align="start">
                            <VStack gap="space-16">
                                <div>
                                    {preTitle && (
                                        <BodyShort textColor="subtle" size="small">
                                            {preTitle}
                                        </BodyShort>
                                    )}
                                    <Heading level="1" size="large">
                                        {title ?? text('@sifSoknadUi.fallbackErrorPage.title')}
                                    </Heading>
                                </div>
                                <BodyShort>{text('@sifSoknadUi.fallbackErrorPage.description')}</BodyShort>
                                <BodyShort>{text('@sifSoknadUi.fallbackErrorPage.tryIntro')}</BodyShort>
                                <List>
                                    <List.Item>
                                        <Link
                                            href="#"
                                            onClick={(evt) => {
                                                evt.preventDefault();
                                                location.reload();
                                            }}>
                                            {text('@sifSoknadUi.fallbackErrorPage.waitAndReload')}
                                        </Link>
                                    </List.Item>
                                    <List.Item>
                                        <Link
                                            href="#"
                                            onClick={(evt) => {
                                                evt.preventDefault();
                                                history.back();
                                            }}>
                                            {text('@sifSoknadUi.fallbackErrorPage.goBack')}
                                        </Link>
                                    </List.Item>
                                </List>
                                <BodyShort>
                                    {text('@sifSoknadUi.fallbackErrorPage.contactIntro')}{' '}
                                    <Link href="https://nav.no/kontaktoss" target="_blank" rel="noopener noreferrer">
                                        {text('@sifSoknadUi.fallbackErrorPage.contactLink')}
                                    </Link>
                                    .
                                </BodyShort>
                            </VStack>

                            {feilId && (
                                <BodyShort size="small" textColor="subtle">
                                    {text('@sifSoknadUi.fallbackErrorPage.errorId', { feilId })}
                                </BodyShort>
                            )}
                        </VStack>

                        <div>
                            <Heading level="1" size="large" spacing>
                                Something went wrong
                            </Heading>
                            <BodyShort spacing>
                                This was caused by a technical fault. Please refresh this page or try again in a few
                                minutes.
                            </BodyShort>
                            <BodyShort>
                                <Link target="_blank" href="https://www.nav.no/kontaktoss/en" rel="noopener noreferrer">
                                    Contact us (opens in new tab)
                                </Link>{' '}
                                if the problem persists.
                            </BodyShort>
                        </div>
                    </HGrid>
                </Box>
            </Page.Block>
        </Page>
    );
};
