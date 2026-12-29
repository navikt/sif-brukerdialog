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
    useStepNavigation,
} from '@sif/soknad-app';
import { MedlemskapSummary } from '@sif/soknad-forms';
import { FormLayout, SifAlert, SifInfoCard, SøkerOppsummering } from '@sif/soknad-ui/components';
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

interface FormValues {
    bekrefterOpplysninger: boolean;
}

const { Checkbox } = createSifFormComponents<FormValues>();

export const OppsummeringSteg = () => {
    useSkyraReloader();
    const { søker } = useAppContext();
    const { locale, text } = useAppIntl();
    const { validateField } = useSifValidate('oppsummeringForm');
    const { avbryt } = useAvbryt();
    const { navigateToStep } = useStepNavigation();
    const [starterPåNytt, setStarterPåNytt] = useState(false);
    const søknadsdata = useSøknadsdata<Søknadsdata>();

    const dto = søknadsdataToSøknadDTO({
        søker,
        søknadsdata,
        språk: locale,
    });

    // Vedlegg hentes fra søknadsdata fordi DTO bare har URL-ene.
    const barnData = søknadsdata[SøknadStepId.OM_BARNET];
    const fødselsattester = barnData?.type === 'annetBarnUtenFnr' ? barnData.fødselsattest : [];
    const legeerklæringer = søknadsdata[SøknadStepId.LEGEERKLÆRING]?.vedlegg ?? [];
    const vedlegg = [...fødselsattester, ...legeerklæringer];
    // Frilansoppdrag finnes ikke i DTO.
    const frilansoppdrag = søknadsdata[SøknadStepId.ARBEIDSSITUASJON]?.frilansoppdrag ?? [];

    const vedleggskontroll = useManglendeVedlegg(vedlegg.map(({ id }) => id));
    const manglendeVedleggIder = vedleggskontroll.data ?? [];
    const vedleggErKontrollert = vedlegg.length === 0 || (vedleggskontroll.isSuccess && !vedleggskontroll.isFetching);
    const kanSendeInn = !!dto && vedleggErKontrollert && manglendeVedleggIder.length === 0;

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
                    <SifInfoCard variant="error">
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

                {dto && (
                    <VStack gap="space-32">
                        <FormLayout.Summary>
                            <SøkerOppsummering søker={søker} />
                            <BarnOppsummering
                                barn={dto.barn}
                                fødselsattester={fødselsattester}
                                manglendeVedleggIder={manglendeVedleggIder}
                            />
                            <KursOppsummering data={dto} />
                            <ArbeidssituasjonOppsummering data={dto} frilansoppdrag={frilansoppdrag} />
                            <ArbeidstidOppsummering data={dto} />
                            <MedlemskapSummary
                                medlemskap={dto.medlemskap}
                                onEdit={() => navigateToStep(SøknadStepId.MEDLEMSKAP)}
                            />
                            <DokumentasjonOppsummering
                                data={dto}
                                vedlegg={legeerklæringer}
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
                            {vedlegg.length > 0 && vedleggskontroll.isError ? (
                                <SifAlert variant="error">
                                    <VStack gap="space-8" align="start">
                                        <BodyLong>
                                            <AppText id="oppsummeringSteg.dokumentasjon.sjekkFeilet" />
                                        </BodyLong>
                                        <Button
                                            type="button"
                                            variant="secondary"
                                            size="small"
                                            loading={vedleggskontroll.isFetching}
                                            onClick={() => void vedleggskontroll.refetch()}>
                                            <AppText id="oppsummeringSteg.dokumentasjon.prøvIgjen" />
                                        </Button>
                                    </VStack>
                                </SifAlert>
                            ) : manglendeVedleggIder.length > 0 ? (
                                <SifAlert variant="error">
                                    <AppText
                                        id="oppsummeringSteg.dokumentasjon.mangler"
                                        values={{
                                            antall: manglendeVedleggIder.length,
                                        }}
                                    />
                                </SifAlert>
                            ) : null}
                            {sendSøknadError && <SøknadSubmitErrorAlert error={sendSøknadError} />}
                        </FormLayout.Questions>
                    </VStack>
                )}
            </SøknadStepForm>
        </SøknadStep>
    );
};
