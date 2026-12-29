import { AppText, useAppIntl } from '@app/i18n';
import { BodyLong, List, ReadMore } from '@navikt/ds-react';

type Props = {
    type: 'arbeidsforhold.ansatt' | 'arbeidsforhold.frilanser' | 'arbeidsforhold.selvstendig';
};

export const NormalTimerHjelp = ({ type }: Props) => {
    const { text } = useAppIntl();

    return (
        <ReadMore header={text('arbeidsforhold.normalTimer.info.tittel')}>
            <BodyLong>
                <AppText id={`${type}.normalTimer.info`} />
            </BodyLong>
            <List>
                <List.Item>
                    <AppText id="arbeidsforhold.normalTimer.info.list.item.1" />
                </List.Item>
                <List.Item>
                    <AppText id="arbeidsforhold.normalTimer.info.list.item.2" />
                </List.Item>
            </List>
            <ReadMore header={text('arbeidsforhold.normalTimer.info.turnus.tittel')}>
                <BodyLong>
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.1" />
                </BodyLong>
                <BodyLong>
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.2" />
                </BodyLong>
                <BodyLong>
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.3" />
                </BodyLong>
                <BodyLong>
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.4" />
                </BodyLong>
                <BodyLong>
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.4a" />
                </BodyLong>
                <BodyLong>
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.4b" />
                </BodyLong>
                <BodyLong>
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.5" />
                </BodyLong>
            </ReadMore>
            <ReadMore header={text('arbeidsforhold.normalTimer.info.varierende.tittel')}>
                <BodyLong>
                    <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.1" />
                </BodyLong>
                <BodyLong>
                    <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.2" />
                </BodyLong>
                <BodyLong>
                    <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.3" />
                </BodyLong>
                <BodyLong>
                    <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.4" />
                </BodyLong>
                <BodyLong>
                    <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.5" />
                </BodyLong>
                <BodyLong>
                    <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.6" />
                </BodyLong>
            </ReadMore>
            {type === 'arbeidsforhold.ansatt' && (
                <ReadMore header={text('arbeidsforhold.normalTimer.info.utbetalingFraNAV.tittel')}>
                    <BodyLong>
                        <AppText id="arbeidsforhold.normalTimer.info.utbetalingFraNAV.avsnitt.1" />
                    </BodyLong>
                </ReadMore>
            )}
        </ReadMore>
    );
};
