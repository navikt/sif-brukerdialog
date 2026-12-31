import { type AppIntlShape, AppText, useAppIntl } from '@app/i18n';
import type { ArbeidssituasjonSøknadsdata, ArbeidstidSøknadsdata, KursSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyLong, Button, Heading, HStack, Modal, ReadMore } from '@navikt/ds-react';
import {
    CustomAnalyticsEvents,
    SøknadStep,
    SøknadStepForm,
    useAnalyticsInstance,
    useSøknadStepForm,
    useStepData,
} from '@sif/soknad-app';
import { FormLayout, SifGuidePanel } from '@sif/soknad-ui/components';
import { useEffect, useState } from 'react';

import { ArbeidIPeriodeSpørsmål } from './ArbeidIPeriodeSpørsmål';
import {
    cleanupArbeidstidFormValues,
    getAktivitetsdatoer,
    getArbeidstidAktiviteter,
    getArbeidstidsdatoer,
    harKunValgtJobberSomNormalt,
    toArbeidstidFormValues,
    toArbeidstidSøknadsdata,
} from './arbeidstidStegUtils';
import type { ArbeidstidAktivitet, ArbeidstidFormValues } from './types';

const stepId = SøknadStepId.ARBEIDSTID;

const getTittel = (aktivitet: ArbeidstidAktivitet, text: AppIntlShape['text']): string => {
    switch (aktivitet.type) {
        case 'ANSATT':
            return aktivitet.navn;
        case 'FRILANSER':
            return text('fraværIPeriode.FrilansLabel');
        case 'SELVSTENDIG':
            return text('fraværIPeriode.SNLabel');
    }
};

export const ArbeidstidSteg = () => {
    const { lagretData: arbeidssituasjon } = useStepData<ArbeidssituasjonSøknadsdata>(SøknadStepId.ARBEIDSSITUASJON);
    const { lagretData: kurs } = useStepData<KursSøknadsdata>(SøknadStepId.KURS);
    return arbeidssituasjon && kurs ? <ArbeidstidStegContent arbeidssituasjon={arbeidssituasjon} kurs={kurs} /> : null;
};

const ArbeidstidStegContent = ({
    arbeidssituasjon,
    kurs,
}: {
    arbeidssituasjon: ArbeidssituasjonSøknadsdata;
    kurs: KursSøknadsdata;
}) => {
    const { text } = useAppIntl();
    const aktiviteter = getArbeidstidAktiviteter(arbeidssituasjon, kurs.søknadsperiode);
    const arbeidstidsdatoer = getArbeidstidsdatoer(kurs.søknadsdatoer);

    const { methods, onSubmit } = useSøknadStepForm<ArbeidstidSøknadsdata, ArbeidstidFormValues>({
        stepId,
        toFormValues: (data) => toArbeidstidFormValues(data, aktiviteter, arbeidstidsdatoer),
        fromDraft: (values) => ({
            ...cleanupArbeidstidFormValues(values, aktiviteter, arbeidstidsdatoer),
            context: { aktiviteter, søknadsdatoer: arbeidstidsdatoer },
        }),
        toSøknadsdata: (values) => toArbeidstidSøknadsdata(values, aktiviteter, arbeidstidsdatoer),
        formOptions: { shouldUnregister: true },
    });
    useEffect(() => {
        methods.register('context');
    }, [methods]);

    const { logCustom } = useAnalyticsInstance();
    const [verdierTilFraværsbekreftelse, setVerdierTilFraværsbekreftelse] = useState<ArbeidstidFormValues>();

    const handleSubmit = (values: ArbeidstidFormValues) => {
        if (harKunValgtJobberSomNormalt(values)) {
            setVerdierTilFraværsbekreftelse(values);
            return;
        }
        onSubmit(values);
    };

    const handleBekreftIngenFravær = (bekrefter: boolean) => {
        void logCustom(CustomAnalyticsEvents.applikasjonInfo, {
            hendelse: bekrefter ? 'bekrefterIngenFraværFraArbeid' : 'avkrefterIngenFraværFraArbeid',
        });
        if (bekrefter && verdierTilFraværsbekreftelse) {
            onSubmit(verdierTilFraværsbekreftelse);
        }
        setVerdierTilFraværsbekreftelse(undefined);
    };

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={handleSubmit}>
                <FormLayout.Content>
                    <SifGuidePanel>
                        <BodyLong>
                            <AppText id="fraværIPeriode.StepInfo.1" />
                        </BodyLong>
                        <BodyLong weight="semibold">
                            <AppText id="fraværIPeriode.StepInfo.1.b" />
                        </BodyLong>
                        <BodyLong>
                            <AppText id="fraværIPeriode.StepInfo.2" />
                        </BodyLong>
                        <ReadMore header={text('fraværIPeriode.StepInfo.3.header')}>
                            <AppText id="fraværIPeriode.StepInfo.3.text" />
                        </ReadMore>
                    </SifGuidePanel>
                    {aktiviteter.map((aktivitet) => (
                        <FormLayout.Section key={aktivitet.id} title={getTittel(aktivitet, text)}>
                            <ArbeidIPeriodeSpørsmål
                                aktivitet={aktivitet}
                                periode={aktivitet.periode ?? kurs.søknadsperiode}
                                datoer={getAktivitetsdatoer(aktivitet, arbeidstidsdatoer)}
                            />
                        </FormLayout.Section>
                    ))}
                </FormLayout.Content>
            </SøknadStepForm>
            <Modal
                open={verdierTilFraværsbekreftelse !== undefined}
                onClose={() => setVerdierTilFraværsbekreftelse(undefined)}
                header={{ heading: text('ingenFraværConfirmation.title') }}>
                <Modal.Body>
                    <Heading level="2" size="small" spacing>
                        <AppText id="ingenFraværConfirmation.heading" />
                    </Heading>
                    <BodyLong spacing>
                        <AppText id="ingenFraværConfirmation.content" />
                    </BodyLong>
                    <HStack gap="space-12">
                        <Button type="button" onClick={() => handleBekreftIngenFravær(true)}>
                            <AppText id="ingenFraværConfirmation.okLabel" />
                        </Button>
                        <Button type="button" variant="secondary" onClick={() => handleBekreftIngenFravær(false)}>
                            <AppText id="ingenFraværConfirmation.cancelLabel" />
                        </Button>
                    </HStack>
                </Modal.Body>
            </Modal>
        </SøknadStep>
    );
};
