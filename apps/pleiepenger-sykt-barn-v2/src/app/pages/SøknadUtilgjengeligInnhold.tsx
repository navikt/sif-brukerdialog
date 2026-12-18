import { BodyShort, Link } from '@navikt/ds-react';
import { ReactNode } from 'react';

import { AppText } from '../i18n';
import { getLenker } from '../lenker';

export const SøknadUtilgjengeligInnhold = () => (
    <>
        <BodyShort spacing={true}>
            <AppText
                id="page.unavailable.info"
                values={{
                    Papirskjema: (content: ReactNode) => (
                        <Link inlineText href={getLenker().pleiepengerBrevskjema}>
                            {content}
                        </Link>
                    ),
                }}
            />
        </BodyShort>
        <BodyShort>
            <AppText id="page.unavailable.beklagelse" />
        </BodyShort>
    </>
);
