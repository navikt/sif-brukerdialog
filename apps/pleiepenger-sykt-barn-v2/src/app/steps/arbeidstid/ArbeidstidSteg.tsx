import { type AppIntlShape, AppText, useAppIntl } from '@app/i18n';
import type { ArbeidssituasjonSøknadsdata } from '@app/types/ArbeidssituasjonSoknadsdata';
import type { ArbeidstidSøknadsdata } from '@app/types/ArbeidstidSoknadsdata';
import type { SøknadsperiodeSøknadsdata } from '@app/types/SøknadsperiodeSoknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyLong, Button, Heading, HStack, Modal } from '@navikt/ds-react';
import {
    CustomAnalyticsEvents,
    SøknadStep,
    SøknadStepForm,
    useAnalyticsInstance,
    useSøknadStepForm,
    useStepData,
} from '@sif/soknad-app';
import { SifGuidePanel } from '@sif/soknad-ui';
import { FormLayout } from '@sif/soknad-ui/components';
import { getDagensDatoIOslo } from '@sif/utils';
import { useState } from 'react';

import { ArbeidIPeriodeSpørsmål } from './ArbeidIPeriodeSpørsmål';
import {
    cleanupArbeidstidFormValues,
    getArbeidstidAktiviteter,
    harFraværFraJobb,
    toArbeidstidFormValues,
    toArbeidstidSøknadsdata,
} from './arbeidstidStegUtils';
import type { ArbeidstidAktivitet, ArbeidstidFormValues } from './types';

const stepId = SøknadStepId.ARBEIDSTID;

const getTittel = ({ text }: AppIntlShape, aktivitet: ArbeidstidAktivitet): string => {
    switch (aktivitet.type) {
        case 'ANSATT':
            return aktivitet.arbeidsgiverNavn ?? '';
        case 'FRILANSER':
            return text('steg.arbeidssituasjon.frilanser.tittel');
        case 'SELVSTENDIG':
            return text('steg.arbeidssituasjon.sn.tittel');
    }
};

export const ArbeidstidSteg = () => {
    const { lagretData: arbeidssituasjon } = useStepData<ArbeidssituasjonSøknadsdata>(SøknadStepId.ARBEIDSSITUASJON);
    const { lagretData: søknadsperiode } = useStepData<SøknadsperiodeSøknadsdata>(SøknadStepId.SOKNADSPERIODE);
    return arbeidssituasjon && søknadsperiode ? (
        <ArbeidstidStegContent arbeidssituasjon={arbeidssituasjon} søknadsperiode={søknadsperiode} />
    ) : null;
};

const ArbeidstidStegContent = ({
    arbeidssituasjon,
    søknadsperiode,
}: {
    arbeidssituasjon: ArbeidssituasjonSøknadsdata;
    søknadsperiode: SøknadsperiodeSøknadsdata;
}) => {
    const appIntl = useAppIntl();
    const { logCustom } = useAnalyticsInstance();
    const aktiviteter = getArbeidstidAktiviteter(arbeidssituasjon, søknadsperiode);
    const [venterPåBekreftelse, setVenterPåBekreftelse] = useState<ArbeidstidFormValues>();
    const { methods, onSubmit } = useSøknadStepForm<ArbeidstidSøknadsdata, ArbeidstidFormValues>({
        stepId,
        toFormValues: (data) => toArbeidstidFormValues(data, aktiviteter),
        fromDraft: (draft) => cleanupArbeidstidFormValues(draft, aktiviteter),
        toSøknadsdata: (values) => toArbeidstidSøknadsdata(values, aktiviteter),
    });
    const søkerFremITid = søknadsperiode.tilOgMed >= getDagensDatoIOslo();

    const handleSubmit = (formValues: ArbeidstidFormValues) => {
        const data = toArbeidstidSøknadsdata(formValues, aktiviteter);
        if (!data || harFraværFraJobb(data)) {
            return onSubmit(formValues);
        }
        setVenterPåBekreftelse(formValues);
    };

    const handleBekreftIngenFravær = (bekrefter: boolean) => {
        void logCustom(CustomAnalyticsEvents.applikasjonInfo, {
            hendelse: bekrefter ? 'bekrefterIngenFraværFraArbeid' : 'avkrefterIngenFraværFraArbeid',
        });
        if (bekrefter && venterPåBekreftelse) {
            onSubmit(venterPåBekreftelse);
        }
        setVenterPåBekreftelse(undefined);
    };

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={handleSubmit}>
                <FormLayout.Content>
                    <SifGuidePanel>
                        <BodyLong>
                            <AppText id="arbeidIPeriode.StepInfo.1" />
                        </BodyLong>
                        <BodyLong>
                            <AppText id="arbeidIPeriode.StepInfo.2" />
                        </BodyLong>
                        {aktiviteter.some(({ type }) => type === 'ANSATT') && (
                            <BodyLong>
                                <AppText id="arbeidIPeriode.StepInfo.3" />
                            </BodyLong>
                        )}
                    </SifGuidePanel>
                    {aktiviteter.map((aktivitet) => (
                        <FormLayout.Section key={aktivitet.id} title={getTittel(appIntl, aktivitet)}>
                            <ArbeidIPeriodeSpørsmål
                                aktivitet={aktivitet}
                                mottarOmsorgsstønad={arbeidssituasjon.omsorgsstønad.mottarOmsorgsstønad}
                                søkerFremITid={søkerFremITid}
                            />
                        </FormLayout.Section>
                    ))}
                </FormLayout.Content>
            </SøknadStepForm>
            <Modal
                open={venterPåBekreftelse !== undefined}
                onClose={() => setVenterPåBekreftelse(undefined)}
                header={{ heading: appIntl.text('arbeidstid.bekreftIngenFravær.tittel'), closeButton: true }}>
                <Modal.Body>
                    <Heading level="2" size="small" spacing>
                        <AppText id="arbeidstid.bekreftIngenFravær.undertittel" />
                    </Heading>
                    <BodyLong>
                        <AppText id="arbeidstid.bekreftIngenFravær.tekst" />
                    </BodyLong>
                    <HStack gap="space-12">
                        <Button type="button" onClick={() => handleBekreftIngenFravær(true)}>
                            <AppText id="arbeidstid.bekreftIngenFravær.ja" />
                        </Button>
                        <Button type="button" variant="secondary" onClick={() => handleBekreftIngenFravær(false)}>
                            <AppText id="arbeidstid.bekreftIngenFravær.nei" />
                        </Button>
                    </HStack>
                </Modal.Body>
            </Modal>
        </SøknadStep>
    );
};
