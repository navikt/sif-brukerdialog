import { AppText, useAppIntl } from '@app/i18n';
import { BodyLong, List, ReadMore } from '@navikt/ds-react';

const turnusTekstNøkler = [
    'arbeidsforhold.normalTimer.info.turnus.avsnitt.1',
    'arbeidsforhold.normalTimer.info.turnus.avsnitt.2',
    'arbeidsforhold.normalTimer.info.turnus.avsnitt.3',
    'arbeidsforhold.normalTimer.info.turnus.avsnitt.4',
    'arbeidsforhold.normalTimer.info.turnus.avsnitt.4a',
    'arbeidsforhold.normalTimer.info.turnus.avsnitt.4b',
    'arbeidsforhold.normalTimer.info.turnus.avsnitt.5',
] as const;
const varierendeTekstNøkler = [
    'arbeidsforhold.normalTimer.info.varierende.avsnitt.1',
    'arbeidsforhold.normalTimer.info.varierende.avsnitt.2',
    'arbeidsforhold.normalTimer.info.varierende.avsnitt.3',
    'arbeidsforhold.normalTimer.info.varierende.avsnitt.4',
    'arbeidsforhold.normalTimer.info.varierende.avsnitt.5',
    'arbeidsforhold.normalTimer.info.varierende.avsnitt.6',
] as const;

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
                {turnusTekstNøkler.map((id) => (
                    <BodyLong key={id}>
                        <AppText id={id} />
                    </BodyLong>
                ))}
            </ReadMore>
            <ReadMore header={text('arbeidsforhold.normalTimer.info.varierende.tittel')}>
                {varierendeTekstNøkler.map((id) => (
                    <BodyLong key={id}>
                        <AppText id={id} />
                    </BodyLong>
                ))}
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
