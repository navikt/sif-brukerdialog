import { useAppContext } from '@app/context/AppContext';
import { useAppIntl } from '@app/i18n';
import { BodyLong, VStack } from '@navikt/ds-react';
import { SøknadVelkommenPage } from '@sif/soknad-app';

import { OmSøknaden } from './om-søknaden/OmSøknaden';

export const VelkommenPage = () => {
    const { text } = useAppIntl();
    const { søker } = useAppContext();

    return (
        <SøknadVelkommenPage
            title={text('application.title')}
            guide={{
                navn: søker.fornavn || '',
                content: (
                    <VStack gap="space-20">
                        <BodyLong size="large">{text('page.velkommen.guide.ingress')}</BodyLong>
                        <BodyLong>{text('page.velkommen.guide.tekst.1')}</BodyLong>
                        <BodyLong>{text('page.velkommen.guide.tekst.2')}</BodyLong>
                    </VStack>
                ),
            }}>
            <OmSøknaden />
        </SøknadVelkommenPage>
    );
};
