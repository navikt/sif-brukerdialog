import { AppText, useAppIntl } from '@app/i18n';
import { BodyShort, ReadMore, VStack } from '@navikt/ds-react';

import { Frilanstype } from '../types';

export const InfoArbeiderNormaltTimerAnsatt = () => {
    const { text } = useAppIntl();

    return (
        <ReadMore header={text('arbeidsforhold.ansatt.normalTimer.info.tittel')}>
            <p>
                <AppText id="arbeidsforhold.normalTimer.info.turnus" />
            </p>
            <ReadMore header={text('arbeidsforhold.normalTimer.info.turnus.tittel')}>
                <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.1" />
                <p>
                    <strong>
                        <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.2" />
                    </strong>
                </p>
                <p>
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.3" />
                </p>
                <p>
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.4" />
                    <br />
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.4a" />
                    <br />
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.4b" />
                </p>
                <p>
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.5" />
                </p>
            </ReadMore>
            <ReadMore header={text('arbeidsforhold.normalTimer.info.varierende.tittel')}>
                <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.1" />
                <p>
                    <strong>
                        <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.2" />
                    </strong>
                </p>
                <p>
                    <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.3" />
                </p>
                <p>
                    <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.4" />
                </p>
                <p>
                    <strong>
                        <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.5" />
                    </strong>
                </p>
                <p>
                    <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.6" />
                </p>
            </ReadMore>
        </ReadMore>
    );
};

interface PropsFrilans {
    frilanstype: Frilanstype;
    mottarOmsorgsstønadFosterhjemsgodtgjørelse?: boolean;
}

export const InfoArbeiderNormaltTimerFrilanser = ({
    frilanstype,
    mottarOmsorgsstønadFosterhjemsgodtgjørelse,
}: PropsFrilans) => {
    const { text } = useAppIntl();

    return (
        <>
            {mottarOmsorgsstønadFosterhjemsgodtgjørelse && (
                <BodyShort spacing={true}>
                    <AppText id="arbeidsforhold.frilanser.normalTimer.frilans.omsorgsstønad" />
                </BodyShort>
            )}
            <ReadMore header={text('arbeidsforhold.frilanser.normalTimer.frilans.info.tittel')}>
                <p>
                    <AppText id={`arbeidsforhold.frilanser.normalTimer.frilans.${frilanstype}.info.1`} />
                </p>
                <p>
                    <AppText id={`arbeidsforhold.frilanser.normalTimer.frilans.${frilanstype}.info.2`} />
                </p>
                {frilanstype === Frilanstype.FRILANS_HONORAR && (
                    <>
                        <p>
                            <strong>
                                <AppText id={`arbeidsforhold.frilanser.normalTimer.frilans.${frilanstype}.info.3`} />
                            </strong>
                        </p>
                        <p>
                            <AppText id={`arbeidsforhold.frilanser.normalTimer.frilans.${frilanstype}.info.4`} />
                        </p>
                    </>
                )}
            </ReadMore>
        </>
    );
};

export const InfoArbeidetNormaltTimerFrilanserAvsluttet = () => {
    const { text } = useAppIntl();

    return (
        <VStack gap="space-8">
            <div>
                <ReadMore header={text('arbeidsforhold.frilanser.avsluttet.info.tittel')}>
                    <AppText id="arbeidsforhold.frilanser.avsluttet.info.tekst" />
                </ReadMore>
                <InfoArbeiderNormaltTimerFrilanser
                    frilanstype={Frilanstype.FRILANS}
                    mottarOmsorgsstønadFosterhjemsgodtgjørelse={false}
                />
            </div>
        </VStack>
    );
};

export const InfoArbeiderNormaltTimerSN = () => {
    const { text } = useAppIntl();

    return (
        <ReadMore header={text('arbeidsforhold.selvstendig.normalTimer.info.tittel')}>
            <p>
                <AppText id="arbeidsforhold.normalTimer.info.turnus" />
            </p>
            <ReadMore header={text('arbeidsforhold.normalTimer.info.turnus.tittel')}>
                <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.1" />
                <p>
                    <strong>
                        <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.2" />
                    </strong>
                </p>
                <p>
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.3" />
                </p>
                <p>
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.4" />
                    <br />
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.4a" />
                    <br />
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.4b" />
                </p>
                <p>
                    <AppText id="arbeidsforhold.normalTimer.info.turnus.avsnitt.5" />
                </p>
            </ReadMore>
            <ReadMore header={text('arbeidsforhold.normalTimer.info.varierende.tittel')}>
                <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.1" />
                <p>
                    <strong>
                        <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.2" />
                    </strong>
                </p>
                <p>
                    <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.3" />
                </p>
                <p>
                    <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.4" />
                </p>
                <p>
                    <strong>
                        <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.5" />
                    </strong>
                </p>
                <p>
                    <AppText id="arbeidsforhold.normalTimer.info.varierende.avsnitt.6" />
                </p>
            </ReadMore>
        </ReadMore>
    );
};
