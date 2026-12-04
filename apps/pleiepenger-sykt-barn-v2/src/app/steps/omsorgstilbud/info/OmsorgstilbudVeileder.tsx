import { AppText, useAppIntl } from '@app/i18n';
import { List, ReadMore } from '@navikt/ds-react';
import { SifGuidePanel } from '@sif/soknad-ui';

export const OmsorgstilbudVeileder = () => {
    const { text } = useAppIntl();

    return (
        <SifGuidePanel>
            <p>
                <AppText id="steg.omsorgstilbud.veileder.1" />
            </p>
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
            <p>
                <strong>
                    <AppText id="steg.omsorgstilbud.veileder.2" />
                </strong>
            </p>
            <ReadMore header={text('steg.omsorgstilbud.eksempel.tittel')}>
                <p>
                    <AppText id="steg.omsorgstilbud.eksempel.1" />
                </p>
                <p>
                    <AppText id="steg.omsorgstilbud.eksempel.2" />
                </p>
            </ReadMore>
            <ReadMore header={text('steg.omsorgstilbud.veileder.3')}>
                <p>
                    <AppText id="steg.omsorgstilbud.veileder.3.1" />{' '}
                    <strong>
                        <AppText id="steg.omsorgstilbud.veileder.3.2" />
                    </strong>{' '}
                    <AppText id="steg.omsorgstilbud.veileder.3.3" />
                </p>
                <p>
                    <AppText id="steg.omsorgstilbud.veileder.3.4" />
                </p>
            </ReadMore>
            <ReadMore header={text('steg.omsorgstilbud.veileder.4')}>
                <p>
                    <AppText id="steg.omsorgstilbud.veileder.4.1" />
                </p>
            </ReadMore>
            <ReadMore header={text('steg.omsorgstilbud.veileder.5')}>
                <p>
                    <AppText id="steg.omsorgstilbud.veileder.5.1" />
                </p>
                <p>
                    <AppText id="steg.omsorgstilbud.veileder.5.2" />
                </p>
                <p>
                    <AppText
                        id="steg.omsorgstilbud.veileder.5.3"
                        values={{ strong: (children) => <strong>{children}</strong> }}
                    />
                </p>
                <p>
                    <AppText id="steg.omsorgstilbud.veileder.5.4" />
                </p>
            </ReadMore>
        </SifGuidePanel>
    );
};
