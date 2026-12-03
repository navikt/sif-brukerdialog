import { useAppIntl } from '@app/i18n';
import { getAppEnv } from '@app/setup/appEnv';
import { SøknadKvitteringPage } from '@sif/soknad-ui';

export const KvitteringPage = () => {
    const { text } = useAppIntl();

    return (
        <SøknadKvitteringPage
            documentTitle={text('kvittering.documentTitle')}
            applicationTitle={text('application.title')}
            infoTittel={text('kvittering.title')}
            appRootUrl={getAppEnv().PUBLIC_PATH}
        />
    );
};
