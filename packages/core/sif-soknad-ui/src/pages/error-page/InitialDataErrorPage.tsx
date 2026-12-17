import { BodyLong, Heading } from '@navikt/ds-react';

import { SifInfoCard } from '../../components/sif-info-card/SifInfoCard';
import { SifSoknadUiText } from '../../i18n';
import { ErrorPage } from './ErrorPage';

interface Props {
    applicationTitle: string;
}

export const InitialDataErrorPage = ({ applicationTitle }: Props) => {
    return (
        <ErrorPage applicationTitle={applicationTitle}>
            <SifInfoCard variant="warning">
                <Heading level="2" size="small" spacing>
                    <SifSoknadUiText id="@sifSoknadUi.initialDataError.title" />
                </Heading>
                <BodyLong>
                    <SifSoknadUiText id="@sifSoknadUi.initialDataError.description" />
                </BodyLong>
            </SifInfoCard>
        </ErrorPage>
    );
};
