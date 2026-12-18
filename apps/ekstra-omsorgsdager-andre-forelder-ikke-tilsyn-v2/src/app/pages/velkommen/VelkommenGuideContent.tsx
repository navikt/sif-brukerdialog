import { AppText } from '@app/i18n';
import { BodyLong, List } from '@navikt/ds-react';

export const VelkommenGuideContent = () => (
    <BodyLong as="div">
        <BodyLong size="large">
            <AppText id="page.velkommen.guide.ingress" />
        </BodyLong>
        <p>
            <AppText id="page.velkommen.guide.tekst.1" />
        </p>
        <List>
            <List.Item>
                <AppText id="page.velkommen.guide.tekst.1.1" />
            </List.Item>
            <List.Item>
                <AppText id="page.velkommen.guide.tekst.1.2" />
            </List.Item>
            <List.Item>
                <AppText id="page.velkommen.guide.tekst.1.3" />
            </List.Item>
            <List.Item>
                <AppText id="page.velkommen.guide.tekst.1.4" />
            </List.Item>
            <List.Item>
                <AppText id="page.velkommen.guide.tekst.1.5" />
            </List.Item>
        </List>
        <p>
            <AppText id="page.velkommen.guide.tekst.2" />
        </p>
    </BodyLong>
);
