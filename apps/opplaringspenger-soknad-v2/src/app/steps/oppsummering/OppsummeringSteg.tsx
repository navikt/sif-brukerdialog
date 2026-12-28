import { useAppContext } from '@app/context/AppContext';
import { AppText, useAppIntl } from '@app/i18n';
import type { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { søknadsdataToSøknadDTO } from '@app/utils/soknadsdataToSoknadDTO';
import { BodyLong, Button, Heading, VStack } from '@navikt/ds-react';
import { useManglendeVedlegg } from '@sif/api/k9-brukerdialog-prosessering';
import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import {
    SøknadStep,
    SøknadStepForm,
    SøknadSubmitErrorAlert,
    useAvbryt,
    useSendSøknad,
    useSøknadInnsendingPågår,
    useSøknadsdata,
} from '@sif/soknad-app';
import { AriaLiveRegion, FormLayout, SifAlert, SifInfoCard, SøkerOppsummering } from '@sif/soknad-ui/components';
import { useSkyraReloader } from '@sif/surveys';
import { getCheckedValidator } from '@sif/validation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { sendSøknad } from '../../api/sendSoknad';
import { ArbeidssituasjonOppsummering } from './parts/ArbeidssituasjonOppsummering';
import { ArbeidstidOppsummering } from './parts/ArbeidstidOppsummering';
import { BarnOppsummering } from './parts/BarnOppsummering';
import { DokumentasjonOppsummering } from './parts/DokumentasjonOppsummering';
import { KursOppsummering } from './parts/KursOppsummering';
import { MedlemskapOppsummering } from './parts/MedlemskapOppsummering';

interface FormValues {
    bekrefterOpplysninger: boolean;
}

const { Checkbox } = createSifFormComponents<FormValues>();

export const OppsummeringSteg = () => {
    useSkyraReloader();
    const { søker, institusjoner } = useAppContext();
    const { locale, text } = useAppIntl();
    const { validateField } = useSifValidate('oppsummeringForm');
    const { avbryt } = useAvbryt();
    const [starterPåNytt, setStarterPåNytt] = useState(false);
    const søknadsdata = useSøknadsdata<Søknadsdata>();

    const dto = søknadsdataToSøknadDTO({
        søker,
        institusjoner,
        søknadsdata,
        språk: locale,
    });

    const barnData = søknadsdata[SøknadStepId.OM_BARNET];
    const kursData = søknadsdata[SøknadStepId.KURS];
    const arbeidData = søknadsdata[SøknadStepId.ARBEIDSSITUASJON];
    const dokumentasjonData = søknadsdata[SøknadStepId.LEGEERKLÆRING];
    const fødselsattester = barnData?.type === 'annetBarnUtenFnr' ? barnData.fødselsattest : [];
    const vedlegg = [...fødselsattester, ...(dokumentasjonData?.vedlegg ?? [])];

    const { data: manglendeVedleggIder = [], isFetching: sjekkerVedlegg } = useManglendeVedlegg(
        vedlegg.map(({ id }) => id),
    );
    const kanSendeInn = !!dto && !sjekkerVedlegg && manglendeVedleggIder.length === 0;

    const methods = useForm<FormValues>();
    const { sendSøknad: send, sendSøknadError } = useSendSøknad(sendSøknad);
    const innsendingPågår = useSøknadInnsendingPågår();

    const onSubmit = ({ bekrefterOpplysninger }: FormValues) => {
        if (dto && kanSendeInn) {
            send({ ...dto, harBekreftetOpplysninger: bekrefterOpplysninger });
        }
    };

    return (
        <SøknadStep stepId={SøknadStepId.OPPSUMMERING}>
            <SøknadStepForm
                stepId={SøknadStepId.OPPSUMMERING}
                methods={methods}
                onSubmit={onSubmit}
                isFinalSubmit={true}
                submitLabel={text('oppsummeringSteg.send')}
                submitDisabled={!kanSendeInn}>
                {!dto && (
                    <SifInfoCard variant="warning">
                        <VStack gap="space-8">
                            <Heading level="2" size="small">
                                <AppText id="oppsummeringSteg.feil.tittel" />
                            </Heading>
                            <BodyLong>
                                <AppText id="oppsummeringSteg.feil.innhold" />
                            </BodyLong>
                            <div>
                                <Button
                                    type="button"
                                    variant="secondary"
                                    size="small"
                                    loading={starterPåNytt}
                                    onClick={async () => {
                                        setStarterPåNytt(true);
                                        await avbryt();
                                    }}>
                                    <AppText id="oppsummeringSteg.feil.startPåNytt" />
                                </Button>
                            </div>
                        </VStack>
                    </SifInfoCard>
                )}

                {dto && barnData && kursData && arbeidData && dokumentasjonData && (
                    <VStack gap="space-32">
                        <FormLayout.Summary>
                            <SøkerOppsummering søker={søker} />
                            <BarnOppsummering barn={barnData} manglendeVedleggIder={manglendeVedleggIder} />
                            <KursOppsummering kurs={kursData} />
                            <ArbeidssituasjonOppsummering data={dto} arbeidssituasjon={arbeidData} />
                            <ArbeidstidOppsummering data={dto} />
                            <MedlemskapOppsummering medlemskap={dto.medlemskap} />
                            <DokumentasjonOppsummering
                                data={dto}
                                dokumentasjon={dokumentasjonData}
                                manglendeVedleggIder={manglendeVedleggIder}
                            />
                        </FormLayout.Summary>

                        <FormLayout.Questions>
                            <Checkbox
                                name="bekrefterOpplysninger"
                                disabled={innsendingPågår}
                                validate={validateField('bekrefterOpplysninger', getCheckedValidator())}>
                                <AppText id="oppsummeringSteg.bekrefterOpplysninger.label" />
                            </Checkbox>
                            <AriaLiveRegion visible={manglendeVedleggIder.length > 0} politeness="polite">
                                <SifAlert variant="error">
                                    <AppText
                                        id="oppsummeringSteg.dokumentasjon.mangler"
                                        values={{
                                            antall: manglendeVedleggIder.length,
                                        }}
                                    />
                                </SifAlert>
                            </AriaLiveRegion>
                            {sendSøknadError && <SøknadSubmitErrorAlert error={sendSøknadError} />}
                        </FormLayout.Questions>
                    </VStack>
                )}
            </SøknadStepForm>
        </SøknadStep>
    );
};
