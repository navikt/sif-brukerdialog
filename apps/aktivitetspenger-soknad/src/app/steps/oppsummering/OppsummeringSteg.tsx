import { sendSøknad } from '@app/api/sendSoknad';
import { useAppContext } from '@app/context/AppContext';
import { AppText, useAppIntl } from '@app/i18n';
import { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { søknadsdataToSøknadDTO } from '@app/utils/soknadsdataToSoknadDTO';
import { BodyLong, Heading, VStack } from '@navikt/ds-react';
import { isProd } from '@sif/env';
import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSendSøknad, useSøknadInnsendingPågår, useSøknadsdata } from '@sif/soknad-app';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui';
import { dateToISODate, ISODate } from '@sif/utils';
import { getCheckedValidator } from '@sif/validation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { InnsendingFeiletAlert } from './InnsendingFeiletAlert';
import { BarnOppsummering } from './parts/BarnOppsummering';
import { BostedOppsummering } from './parts/BostedOppsummering';
import { KontonummerOppsummering } from './parts/KontonummerOppsummering';
import { MedlemskapOppsummering } from './parts/MedlemskapOppsummering';
import { StartdatoSpørsmål } from './parts/StartdatoSpørsmål';

type FormValues = {
    bekrefterOpplysninger: boolean;
};

const { Checkbox } = createSifFormComponents<FormValues>();

export const OppsummeringSteg = () => {
    const stepId = SøknadStepId.OPPSUMMERING;
    const { locale } = useAppIntl();

    const { validateField } = useSifValidate('oppsummeringForm');
    const [startdato, setStartdato] = useState<ISODate | undefined>();
    const inkluderStartdatoSpørsmål = isProd() ? false : true;

    const { søker, kontoInfo, registrerteBarn } = useAppContext();
    const søknadsdata = useSøknadsdata<Søknadsdata>();

    const dto = søknadsdataToSøknadDTO(
        {
            søker,
            kontoInfo,
            søknadsdata,
            språk: locale,
            startdato,
        },
        inkluderStartdatoSpørsmål,
    );

    const methods = useForm<FormValues>();
    const { sendSøknad: send, sendSøknadError } = useSendSøknad(sendSøknad);
    const innsendingPågår = useSøknadInnsendingPågår();

    const onSubmit = ({ bekrefterOpplysninger }: FormValues) => {
        if (dto) {
            send({ ...dto, harBekreftetOpplysninger: bekrefterOpplysninger });
        }
    };

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm
                stepId={stepId}
                methods={methods}
                onSubmit={onSubmit}
                isFinalSubmit={true}
                submitDisabled={!dto}>
                {inkluderStartdatoSpørsmål && (
                    <StartdatoSpørsmål
                        value={startdato}
                        onDateChange={(dato) => {
                            setStartdato(dato ? dateToISODate(dato) : undefined);
                        }}
                    />
                )}

                {!dto && (
                    <SifInfoCard variant="warning">
                        <VStack gap="space-8">
                            <Heading level="2" size="small">
                                <AppText id="oppsummeringSteg.feil.tittel" />
                            </Heading>
                            <BodyLong>
                                <AppText id="oppsummeringSteg.feil.innhold" />
                            </BodyLong>
                        </VStack>
                    </SifInfoCard>
                )}

                {dto && (
                    <>
                        <FormLayout.Summary>
                            <KontonummerOppsummering
                                kontonummerInfo={dto.kontonummerInfo}
                                kontoOppslagInfo={kontoInfo}
                            />
                            <BostedOppsummering erBosattITrondheim={dto.erBosattITrondheim} />
                            <MedlemskapOppsummering medlemskap={dto.medlemskap} />
                            <BarnOppsummering barn={registrerteBarn} barnErRiktig={dto.barnErRiktig} />
                        </FormLayout.Summary>
                        <FormLayout.Questions>
                            <Checkbox
                                name="bekrefterOpplysninger"
                                disabled={innsendingPågår}
                                validate={validateField('bekrefterOpplysninger', getCheckedValidator())}>
                                <AppText id="oppsummeringSteg.bekrefterOpplysninger.label" />
                            </Checkbox>
                        </FormLayout.Questions>
                        {sendSøknadError && <InnsendingFeiletAlert error={sendSøknadError} />}
                    </>
                )}
            </SøknadStepForm>
        </SøknadStep>
    );
};
