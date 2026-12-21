import { AppText, useAppIntl } from '@app/i18n';
import { BodyLong, Link, ReadMore } from '@navikt/ds-react';

export const InfoForFarVedNyttBarn = () => {
    const { text } = useAppIntl();

    return (
        <ReadMore header={text('omBarnetSteg.infoForFarVedNyttBarn.tittel')}>
            <BodyLong spacing>
                <AppText
                    id="omBarnetSteg.infoForFarVedNyttBarn.info.1"
                    values={{
                        Lenke: (children) => (
                            <Link href="https://farskapsportal.nav.no/nb/" target="_blank" rel="noopener noreferrer">
                                {children}
                            </Link>
                        ),
                    }}
                />
            </BodyLong>
            <BodyLong>
                <AppText id="omBarnetSteg.infoForFarVedNyttBarn.info.2" />
            </BodyLong>
        </ReadMore>
    );
};
