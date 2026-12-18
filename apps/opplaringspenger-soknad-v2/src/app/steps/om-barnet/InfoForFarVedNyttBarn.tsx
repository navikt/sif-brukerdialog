import { BodyLong, Link, ReadMore } from '@navikt/ds-react';

import { OmBarnetText, useOmBarnetIntl } from './i18n';

export const InfoForFarVedNyttBarn = () => {
    const { text } = useOmBarnetIntl();

    return (
        <ReadMore header={text('omBarnetSteg.infoForFarVedNyttBarn.tittel')}>
            <BodyLong spacing>
                <OmBarnetText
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
                <OmBarnetText id="omBarnetSteg.infoForFarVedNyttBarn.info.2" />
            </BodyLong>
        </ReadMore>
    );
};
