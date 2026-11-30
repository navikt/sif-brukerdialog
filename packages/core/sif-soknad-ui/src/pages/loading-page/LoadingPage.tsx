import { Box, HStack, Loader } from '@navikt/ds-react';
import { ApplicationPage } from '@sif/soknad-ui/pages';

import { useSifSoknadUiIntl } from '../../i18n';

interface Props {
    applicationTitle: string;
}

export const LoadingPage = ({ applicationTitle }: Props) => {
    const { text } = useSifSoknadUiIntl();

    return (
        <ApplicationPage
            headerLevel="1"
            documentTitle={text('@sifSoknadUi.loadingPage.documentTitle', { applicationTitle })}
            applicationTitle={applicationTitle}>
            <Box paddingBlock="space-64">
                <HStack justify="center">
                    <Loader size="3xlarge" title={text('@sifSoknadUi.loadingPage.loaderTitle')} />
                </HStack>
            </Box>
        </ApplicationPage>
    );
};
