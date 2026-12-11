import { WrenchIcon } from '@navikt/aksel-icons';
import { BodyLong, Box, Heading, HGrid, InfoCard, Link, Page, Switch, VStack } from '@navikt/ds-react';
import { useState } from 'react';

import SideKort from './SideKort';
import { sider, SideType } from './sider';

const seksjoner: Array<{ type: SideType; tittel: string }> = [
    { type: 'demo', tittel: 'Demoer' },
    { type: 'storybook', tittel: 'Storybooks' },
];

const byggetidspunkt = new Intl.DateTimeFormat('nb-NO', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'Europe/Oslo',
}).format(new Date(__BUILD_TIME__));

const App = () => {
    const [visBareV2, setVisBareV2] = useState(false);
    const filtrerteSider = sider.filter((side) => (visBareV2 ? side.v2 === true : side.v2 !== true));

    return (
        <Page>
            <Page.Block as="main" width="lg" gutters>
                <VStack gap="space-32" paddingBlock="space-48">
                    <VStack gap="space-16">
                        <Heading level="1" size="large">
                            Sif brukerdialog
                        </Heading>
                        <BodyLong>Demoer og storybooks som publiseres fra monorepoet.</BodyLong>
                    </VStack>

                    <VStack gap="space-8">
                        <Switch checked={visBareV2} onChange={(event) => setVisBareV2(event.target.checked)}>
                            Vis V2-applikasjoner
                        </Switch>

                        {visBareV2 ? (
                            <InfoCard data-color="info">
                                <InfoCard.Message icon={<WrenchIcon aria-hidden fontSize="3rem" />} data-color="info">
                                    Dette er applikasjoner som baserer seg på nytt skjemarammeverk.
                                    <br /> Ingen av dem er foreløpig prodsatt.
                                </InfoCard.Message>
                            </InfoCard>
                        ) : null}
                    </VStack>

                    {seksjoner.map(({ type, tittel }) => {
                        const sideriSeksjon = filtrerteSider.filter((side) => side.type === type && !side.disabled);
                        const disabledSideriSeksjon = filtrerteSider.filter(
                            (side) => side.type === type && side.disabled,
                        );
                        if (sideriSeksjon.length + disabledSideriSeksjon.length === 0) {
                            return null;
                        }
                        return (
                            <VStack key={type} gap="space-16">
                                <Heading level="2" size="medium">
                                    {tittel}
                                </Heading>
                                <HGrid gap="space-16" columns={{ xs: 1, md: 2 }}>
                                    {sideriSeksjon.map((side) => (
                                        <SideKort key={side.path} side={side} />
                                    ))}
                                    {disabledSideriSeksjon.map((side) => (
                                        <SideKort key={side.path} side={side} />
                                    ))}
                                </HGrid>
                            </VStack>
                        );
                    })}

                    <Box paddingBlock="space-16 space-0">
                        <BodyLong size="small" textColor="subtle">
                            Kildekode og dokumentasjon finnes i{' '}
                            <Link href="https://github.com/navikt/sif-brukerdialog" rel="noopener noreferrer">
                                navikt/sif-brukerdialog
                            </Link>
                            .
                        </BodyLong>
                        <BodyLong size="small" textColor="subtle">
                            Bygget fra{' '}
                            <Link
                                href={`https://github.com/navikt/sif-brukerdialog/tree/${__BRANCH__}`}
                                rel="noopener noreferrer">
                                {__BRANCH__}
                            </Link>{' '}
                            (
                            <Link
                                href={`https://github.com/navikt/sif-brukerdialog/commit/${__COMMIT__}`}
                                rel="noopener noreferrer">
                                {__COMMIT__}
                            </Link>
                            ) <time dateTime={__BUILD_TIME__}>{byggetidspunkt}</time>.
                        </BodyLong>
                    </Box>
                </VStack>
            </Page.Block>
        </Page>
    );
};

export default App;
