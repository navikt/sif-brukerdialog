import { BodyLong, Heading } from '@navikt/ds-react';

import { SifInfoCard } from '../../../components/sif-info-card/SifInfoCard';
import { SifSoknadUiText } from '../../../i18n';

export const InitialDataErrorContent = () => {
    return (
        <SifInfoCard variant="warning">
            <Heading level="2" size="small" spacing>
                <SifSoknadUiText id="@sifSoknadUi.initialDataError.title" />
            </Heading>
            <BodyLong>
                <SifSoknadUiText id="@sifSoknadUi.initialDataError.description" />
            </BodyLong>
        </SifInfoCard>
    );
};
