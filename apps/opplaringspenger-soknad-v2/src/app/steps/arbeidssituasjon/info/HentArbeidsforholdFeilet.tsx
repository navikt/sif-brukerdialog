import { AppText } from '@app/i18n';
import { BodyLong, Heading } from '@navikt/ds-react';
import { SifInfoCard } from '@sif/soknad-ui/components';

export const HentArbeidsforholdFeilet = () => (
    <SifInfoCard variant="warning">
        <Heading level="3" size="small" spacing>
            <AppText id="hentArbeidsforholdFeiletInfo.tittel" />
        </Heading>
        <BodyLong spacing>
            <AppText id="hentArbeidsforholdFeiletInfo.tekst.1" />
        </BodyLong>
        <BodyLong spacing>
            <AppText id="hentArbeidsforholdFeiletInfo.tekst.2" />
        </BodyLong>
        <BodyLong spacing>
            <AppText id="hentArbeidsforholdFeiletInfo.tekst.3" />
        </BodyLong>
    </SifInfoCard>
);
