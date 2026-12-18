import { AppText } from '@app/i18n';
import { BodyLong, Link } from '@navikt/ds-react';
import type { ReactNode } from 'react';

export const VelkommenGuideContent = () => (
    <BodyLong as="div">
        <BodyLong size="large">
            <AppText id="page.velkommen.guide.ingress" />
        </BodyLong>
        <p>
            <AppText id="page.velkommen.guide.tekst.1" />
        </p>
        <p>
            <AppText
                id="page.velkommen.guide.tekst.2"
                values={{
                    Lenke: (children: ReactNode) => (
                        <Link href="https://www.nav.no/opplaringspenger" target="_blank" rel="noopener noreferrer">
                            {children}
                        </Link>
                    ),
                }}
            />
        </p>
    </BodyLong>
);
