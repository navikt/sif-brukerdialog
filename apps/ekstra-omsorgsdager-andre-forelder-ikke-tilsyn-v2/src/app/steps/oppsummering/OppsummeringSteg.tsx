import { sendSoknad } from '@app/api/sendSoknad';
import { useAppContext } from '@app/context/AppContext';
import { AppText, useAppIntl } from '@app/i18n';
import type { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { søknadsdataToSøknadDTO } from '@app/utils/soknadsdataToSoknadDTO';
import { BodyLong, Button, Heading, VStack } from '@navikt/ds-react';
import {
    SøknadStep,
    SøknadStepForm,
    useAvbryt,
    useSendSøknad,
    useSøknadInnsendingPågår,
    useSøknadsdata,
} from '@sif/soknad-app';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { AnnenForelderOppsummering } from './AnnenForelderOppsummering';
import { AnnenForelderSituasjonOppsummering } from './AnnenForelderSituasjonOppsummering';
import { BarnOppsummering } from './BarnOppsummering';
import { InnsendingFeiletAlert } from './InnsendingFeiletAlert';
import { SøkerOppsummering } from './SøkerOppsummering';
import { BekrefterOpplysningerSpørsmål, type OppsummeringFormValues } from './spørsmål/BekrefterOpplysningerSpørsmål';

export const OppsummeringSteg = () => {
    const { søker, registrerteBarn } = useAppContext();
    const { locale, text } = useAppIntl();
    const { avbryt } = useAvbryt();
    const [starterPåNytt, setStarterPåNytt] = useState(false);
    const søknadsdata = useSøknadsdata<Søknadsdata>();
    const dto = søknadsdataToSøknadDTO({
        søker,
        registrerteBarn,
        søknadsdata,
        språk: locale,
    });
    const methods = useForm<OppsummeringFormValues>();
    const { sendSøknad, sendSøknadError } = useSendSøknad(sendSoknad);
    const innsendingPågår = useSøknadInnsendingPågår();

    const onSubmit = ({ bekrefterOpplysninger }: OppsummeringFormValues) => {
        if (dto && bekrefterOpplysninger) {
            sendSøknad({ ...dto, harBekreftetOpplysninger: bekrefterOpplysninger });
        }
    };

    return (
        <SøknadStep stepId={SøknadStepId.OPPSUMMERING}>
            <SøknadStepForm
                stepId={SøknadStepId.OPPSUMMERING}
                methods={methods}
                onSubmit={onSubmit}
                isFinalSubmit={true}
                submitLabel={text('step.oppsummering.sendSøknad')}
                submitDisabled={!dto}>
                <FormLayout.Content>
                    {!dto && (
                        <SifInfoCard variant="warning">
                            <VStack gap="space-8">
                                <Heading level="2" size="small">
                                    <AppText id="apiDataValidation.undefined" />
                                </Heading>
                                <BodyLong>
                                    <AppText id="resetMellomlagring.text.1" />
                                </BodyLong>
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="small"
                                    loading={starterPåNytt}
                                    onClick={async () => {
                                        setStarterPåNytt(true);
                                        await avbryt();
                                    }}>
                                    <AppText id="resetMellomlagring.startPåNytt" />
                                </Button>
                            </VStack>
                        </SifInfoCard>
                    )}
                    {dto && (
                        <>
                            <FormLayout.Summary>
                                <SøkerOppsummering søker={søker} />
                                <AnnenForelderOppsummering annenForelder={dto.annenForelder} />
                                <AnnenForelderSituasjonOppsummering annenForelder={dto.annenForelder} />
                                <BarnOppsummering barn={dto.barn} />
                            </FormLayout.Summary>
                            <FormLayout.Questions>
                                <BekrefterOpplysningerSpørsmål disabled={innsendingPågår} />
                            </FormLayout.Questions>
                        </>
                    )}
                    {sendSøknadError && <InnsendingFeiletAlert error={sendSøknadError} />}
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
