import { AppText } from '@app/i18n';
import { BodyLong, Heading } from '@navikt/ds-react';
import { SifInfoCard } from '@sif/soknad-ui/components';

interface Props {
    visFortsettInfo?: boolean;
}

export const HentArbeidsforholdFeiletInfo = ({ visFortsettInfo }: Props) => (
    <SifInfoCard variant="warning">
        <Heading level="3" size="small" spacing={true}>
            <AppText id="hentArbeidsforholdFeiletInfo.tittel" />
        </Heading>
        <BodyLong>
            <AppText id="hentArbeidsforholdFeiletInfo.tekst.1" />
        </BodyLong>
        {visFortsettInfo && (
            <>
                <BodyLong>
                    <AppText id="hentArbeidsforholdFeiletInfo.tekst.2" />
                </BodyLong>
                <BodyLong>
                    <AppText id="hentArbeidsforholdFeiletInfo.tekst.3" />
                </BodyLong>
            </>
        )}
    </SifInfoCard>
);
