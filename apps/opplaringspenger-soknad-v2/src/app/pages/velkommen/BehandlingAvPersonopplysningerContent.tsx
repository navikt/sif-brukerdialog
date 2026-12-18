import { type AppMessageKeys, AppText, useAppIntl } from '@app/i18n';
import { Heading, Link, List, VStack } from '@navikt/ds-react';
import { getSifLenker } from '@sif/soknad-ui/lenker';
import type { ReactNode } from 'react';

export const BehandlingAvPersonopplysningerContent = () => {
    const { locale } = useAppIntl();
    return (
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
                <Heading level="3" size="xsmall" spacing={true}>
                    <AppText id="personopplysninger.3" />
                </Heading>
                <p>
                    <AppText id="personopplysninger.4" />
                </p>
                <List>
                    {(
                        [
                            'personopplysninger.4.1',
                            'personopplysninger.4.2',
                            'personopplysninger.4.3',
                            'personopplysninger.4.4',
                            'personopplysninger.4.5',
                        ] as AppMessageKeys[]
                    ).map((id) => (
                        <List.Item key={id}>
                            <AppText id={id} />
                        </List.Item>
                    ))}
                </List>
            </div>
            <p>
                <AppText id="personopplysninger.5" />
            </p>
            <p>
                <AppText
                    id="personopplysninger.6"
                    values={{
                        Lenke: (children: ReactNode) => (
                            <Link
                                href={getSifLenker(locale === 'nn' ? 'nn' : 'nb').navPersonvernerklaering}
                                target="_blank"
                                rel="noopener noreferrer">
                                {children}
                            </Link>
                        ),
                    }}
                />
            </p>
        </VStack>
    );
};
