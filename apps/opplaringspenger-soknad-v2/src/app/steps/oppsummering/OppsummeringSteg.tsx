import { useAppContext } from '@app/context/AppContext';
import { useAppIntl } from '@app/i18n';
import type { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { søknadsdataToSøknadDTO } from '@app/utils/soknadsdataToSoknadDTO';
import { VStack } from '@navikt/ds-react';
import { useManglendeVedlegg } from '@sif/api/k9-brukerdialog-prosessering';
import { createSifFormComponents } from '@sif/rhf';
import {
    SøknadStep,
    SøknadStepForm,
    SøknadSubmitErrorAlert,
    useSendSøknad,
    useSøknadInnsendingPågår,
    useSøknadsdata,
} from '@sif/soknad-app';
import { FormLayout, SifAlert, SifInfoCard, SøkerOppsummering } from '@sif/soknad-ui/components';
import { useSkyraReloader } from '@sif/surveys';
import { getCheckedValidator } from '@sif/validation';
import { useForm } from 'react-hook-form';

import { sendSøknad } from '../../api/sendSoknad';
import { OppsummeringText, useOppsummeringIntl } from './i18n';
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
    const { locale } = useAppIntl();
    const { text } = useOppsummeringIntl();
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
    const checkedValidator = getCheckedValidator();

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
                submitLabel={text('oppsummering.send')}
                submitDisabled={!kanSendeInn}>
                {!dto && (
                    <SifInfoCard variant="warning">
                        <OppsummeringText id="oppsummering.manglendeData" />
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
                                validate={(value) =>
                                    checkedValidator(value) ? text('oppsummering.ikkeBekreftet') : undefined
                                }>
                                <OppsummeringText id="oppsummering.bekreftelse" />
                            </Checkbox>
                            {manglendeVedleggIder.length > 0 && (
                                <SifAlert variant="error">
                                    <OppsummeringText
                                        id="oppsummering.dokumentasjon.mangler"
                                        values={{
                                            antall: manglendeVedleggIder.length,
                                        }}
                                    />
                                </SifAlert>
                            )}
                            {sendSøknadError && <SøknadSubmitErrorAlert error={sendSøknadError} />}
                        </FormLayout.Questions>
                    </VStack>
                )}
            </SøknadStepForm>
        </SøknadStep>
    );
};
