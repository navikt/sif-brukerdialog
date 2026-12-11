import { BodyLong, Box, Button, Heading } from '@navikt/ds-react';
import { useState } from 'react';

import { SifAlert } from '../../components/sif-alert/SifAlert';
import { SifInfoCard } from '../../components/sif-info-card/SifInfoCard';
import { SifSoknadUiText } from '../../i18n';
import { ErrorPage } from './ErrorPage';

interface Props {
    applicationTitle: string;
    onStartPåNytt: () => Promise<void>;
}

export const MellomlagringErrorPage = ({ applicationTitle, onStartPåNytt }: Props) => {
    const [pending, setPending] = useState(false);
    const [slettingFeilet, setSlettingFeilet] = useState(false);

    const startPåNytt = async () => {
        setPending(true);
        setSlettingFeilet(false);
        try {
            await onStartPåNytt();
        } catch {
            setSlettingFeilet(true);
        } finally {
            setPending(false);
        }
    };

    return (
        <ErrorPage applicationTitle={applicationTitle}>
            <SifInfoCard variant="warning">
                <Heading level="2" size="small" spacing>
                    <SifSoknadUiText id="@sifSoknadUi.mellomlagringError.title" />
                </Heading>
                <BodyLong>
                    <SifSoknadUiText id="@sifSoknadUi.mellomlagringError.description" />
                </BodyLong>
                <Box marginBlock="space-16 space-0">
                    <Button
                        type="button"
                        variant="secondary"
                        size="small"
                        loading={pending}
                        onClick={startPåNytt}
                        data-color="warning">
                        <SifSoknadUiText id="@sifSoknadUi.mellomlagringError.startPåNytt" />
                    </Button>
                </Box>
            </SifInfoCard>
            {slettingFeilet ? (
                <Box marginBlock="space-16 space-0">
                    <SifAlert variant="error">
                        <SifSoknadUiText id="@sifSoknadUi.mellomlagringError.slettingFeilet" />
                    </SifAlert>
                </Box>
            ) : null}
        </ErrorPage>
    );
};
