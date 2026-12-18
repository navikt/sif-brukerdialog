import { AppText, useAppIntl } from '@app/i18n';
import { BodyLong, List, ReadMore, VStack } from '@navikt/ds-react';
import { SifGuidePanel } from '@sif/soknad-ui';

export const OmsorgstilbudVeileder = () => {
    const { text } = useAppIntl();

    return (
        <SifGuidePanel>
            <BodyLong>
                <AppText id="steg.omsorgstilbud.veileder.1" />
            </BodyLong>
            <List>
                <List.Item>
                    <AppText id="steg.omsorgstilbud.veileder.1.1" />
                </List.Item>
                <List.Item>
                    <AppText id="steg.omsorgstilbud.veileder.1.2" />
                </List.Item>
                <List.Item>
                    <AppText id="steg.omsorgstilbud.veileder.1.3" />
                </List.Item>
                <List.Item>
                    <AppText id="steg.omsorgstilbud.veileder.1.4" />
                </List.Item>
                <List.Item>
                    <AppText id="steg.omsorgstilbud.veileder.1.5" />
                </List.Item>
                <List.Item>
                    <AppText id="steg.omsorgstilbud.veileder.1.6" />
                </List.Item>
            </List>
            <BodyLong>
                <strong>
                    <AppText id="steg.omsorgstilbud.veileder.2" />
                </strong>
            </BodyLong>
            <VStack gap="space-8">
                <ReadMore header={text('steg.omsorgstilbud.eksempel.tittel')}>
                    <BodyLong spacing>
                        <AppText id="steg.omsorgstilbud.eksempel.1" />
                    </BodyLong>
                    <BodyLong>
                        <AppText id="steg.omsorgstilbud.eksempel.2" />
                    </BodyLong>
                </ReadMore>
                <ReadMore header={text('steg.omsorgstilbud.veileder.3')}>
                    <BodyLong spacing>
                        <AppText id="steg.omsorgstilbud.veileder.3.1" />{' '}
                        <strong>
                            <AppText id="steg.omsorgstilbud.veileder.3.2" />
                        </strong>{' '}
                        <AppText id="steg.omsorgstilbud.veileder.3.3" />
                    </BodyLong>
                    <BodyLong>
                        <AppText id="steg.omsorgstilbud.veileder.3.4" />
                    </BodyLong>
                </ReadMore>
                <ReadMore header={text('steg.omsorgstilbud.veileder.4')}>
                    <BodyLong>
                        <AppText id="steg.omsorgstilbud.veileder.4.1" />
                    </BodyLong>
                </ReadMore>
                <ReadMore header={text('steg.omsorgstilbud.veileder.5')}>
                    <BodyLong spacing>
                        <AppText id="steg.omsorgstilbud.veileder.5.1" />
                    </BodyLong>
                    <BodyLong spacing>
                        <AppText id="steg.omsorgstilbud.veileder.5.2" />
                    </BodyLong>
                    <BodyLong spacing>
                        <AppText
                            id="steg.omsorgstilbud.veileder.5.3"
                            values={{ strong: (children) => <strong>{children}</strong> }}
                        />
                    </BodyLong>
                    <BodyLong>
                        <AppText id="steg.omsorgstilbud.veileder.5.4" />
                    </BodyLong>
                </ReadMore>
            </VStack>
        </SifGuidePanel>
    );
};
