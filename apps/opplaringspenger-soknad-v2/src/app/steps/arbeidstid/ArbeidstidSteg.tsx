import type { ArbeidssituasjonSøknadsdata, ArbeidstidSøknadsdata, KursSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyLong, Button, Heading, HStack, Modal, ReadMore, VStack } from '@navikt/ds-react';
import { SifInputGroup, useSifValidate } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm, useStepData } from '@sif/soknad-app';
import { FormLayout, SifGuidePanel, SifInfoCard } from '@sif/soknad-ui/components';
import { dateFormatter, durationToDecimalDuration, type ISODate, typedIntlHelper } from '@sif/utils';
import { getRequiredFieldValidator, getTimeValidator } from '@sif/validation';
import { useEffect, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { useIntl } from 'react-intl';

import { RadioGroup, TimeInput } from './arbeidstidFormComponents';
import {
    cleanupArbeidstidFormValues,
    getArbeidstidAktiviteter,
    harKunValgtJobberSomNormalt,
    toArbeidstidFormValues,
    toArbeidstidSøknadsdata,
} from './arbeidstidStegUtils';
import { arbeidstidStegMessages_nb } from './i18n/nb';
import { type ArbeidstidAktivitet, type ArbeidstidFormValues, JobberIPeriodeSvar } from './types';

const stepId = SøknadStepId.ARBEIDSTID;
const useStepIntl = () => typedIntlHelper<keyof typeof arbeidstidStegMessages_nb>(useIntl());

const getHvor = (aktivitet: ArbeidstidAktivitet, text: ReturnType<typeof useStepIntl>['text']) => {
    switch (aktivitet.type) {
        case 'ANSATT':
            return text('arbeidstid.hosArbeidsgiver', { navn: aktivitet.navn });
        case 'FRILANSER':
            return text('arbeidstid.somFrilanser');
        case 'SELVSTENDIG':
            return text('arbeidstid.somSelvstendig');
    }
};

const ArbeidIPeriodeSpørsmål = ({
    aktivitet,
    søknadsdatoer,
}: {
    aktivitet: ArbeidstidAktivitet;
    søknadsdatoer: string[];
}) => {
    const { text, locale } = useStepIntl();
    const { validateField } = useSifValidate('arbeidstidForm');
    const { control, watch, clearErrors } = useFormContext<ArbeidstidFormValues>();
    const prefix = `${aktivitet.fieldPrefix}.arbeidIPeriode` as const;
    const value = watch(prefix);
    const erRedusert = value?.jobberIPerioden === JobberIPeriodeSvar.redusert;
    const hvor = getHvor(aktivitet, text);

    useEffect(() => {
        if (!erRedusert) {
            clearErrors(`${prefix}.enkeltdager`);
        }
    }, [clearErrors, erRedusert, prefix]);

    return (
        <FormLayout.Questions>
            <RadioGroup
                name={`${prefix}.jobberIPerioden`}
                legend={text('fraværIPeriode.jobberIPerioden.spm', { hvor })}
                radios={[
                    {
                        value: JobberIPeriodeSvar.heltFravær,
                        label: text('fraværIPeriode.jobberIPerioden.jobberIkke'),
                    },
                    {
                        value: JobberIPeriodeSvar.redusert,
                        label: text('fraværIPeriode.jobberIPerioden.jobberRedusert'),
                    },
                    {
                        value: JobberIPeriodeSvar.somVanlig,
                        label: text('fraværIPeriode.jobberIPerioden.jobberVanlig'),
                    },
                ]}
                validate={validateField('arbeidIPeriode.jobberIPerioden', getRequiredFieldValidator(), { hvor })}
            />
            {erRedusert && (
                <FormLayout.Panel bleedTop>
                    <FormLayout.Questions>
                        <SifInfoCard>
                            <VStack gap="space-4">
                                <Heading level="3" size="xsmall">
                                    {text('fraværIPeriode.endring.tittel')}
                                </Heading>
                                {text('fraværIPeriode.endring.info')}
                            </VStack>
                        </SifInfoCard>
                        <Controller
                            name={`${prefix}.enkeltdager`}
                            control={control}
                            defaultValue={{}}
                            rules={{
                                validate: (enkeltdager) =>
                                    Object.values(enkeltdager ?? {}).some(
                                        (duration) => durationToDecimalDuration(duration) > 0,
                                    )
                                        ? undefined
                                        : text('fraværIPeriode.validation.ingenTidRegistrert', {
                                              hvor,
                                              ingenFraværSpørsmål: text('fraværIPeriode.jobberIPerioden.jobberVanlig'),
                                          }),
                            }}
                            render={() => (
                                <SifInputGroup
                                    name={`${prefix}.enkeltdager`}
                                    legend={text('fraværIPeriode.enkeltdager_gruppe.legend')}>
                                    <VStack gap="space-16">
                                        {søknadsdatoer.map((dato) => (
                                            <TimeInput
                                                key={dato}
                                                name={`${prefix}.enkeltdager.${dato}`}
                                                label={text(
                                                    'fraværIPeriode.arbeidIPeriodeSpørsmål.monthHeader.noAccordion',
                                                    {
                                                        date: dateFormatter.compact(dato as ISODate, locale),
                                                    },
                                                )}
                                                timeInputLayout={{ justifyContent: 'left', compact: true }}
                                                validate={validateField(
                                                    'arbeidIPeriode.enkeltdag',
                                                    getTimeValidator({
                                                        required: true,
                                                        min: { hours: 0, minutes: 0 },
                                                        max: { hours: 24, minutes: 0 },
                                                    }),
                                                    {
                                                        dato: dateFormatter.compact(dato as ISODate, locale),
                                                        hvor,
                                                    },
                                                )}
                                            />
                                        ))}
                                    </VStack>
                                </SifInputGroup>
                            )}
                        />
                    </FormLayout.Questions>
                </FormLayout.Panel>
            )}
        </FormLayout.Questions>
    );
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
    const { text } = useStepIntl();
    const aktiviteter = getArbeidstidAktiviteter(arbeidssituasjon, kurs.søknadsperiode);
    const søknadsdatoer = kurs.søknadsdatoer;
    const [bekreftelse, setBekreftelse] = useState<ArbeidstidFormValues>();
    const { methods, onSubmit } = useSøknadStepForm<ArbeidstidSøknadsdata, ArbeidstidFormValues>({
        stepId,
        toFormValues: (data) => ({
            ...toArbeidstidFormValues(data, aktiviteter, søknadsdatoer),
            context: { aktiviteter, søknadsdatoer },
        }),
        fromDraft: (values) => ({
            ...cleanupArbeidstidFormValues(values, aktiviteter, søknadsdatoer),
            context: { aktiviteter, søknadsdatoer },
        }),
        toSøknadsdata: (values) => toArbeidstidSøknadsdata(values, aktiviteter, søknadsdatoer),
        formOptions: { shouldUnregister: true },
    });
    useEffect(() => {
        methods.register('context');
    }, [methods]);

    const handleSubmit = (values: ArbeidstidFormValues) => {
        if (harKunValgtJobberSomNormalt(values)) {
            setBekreftelse(values);
            return;
        }
        onSubmit(values);
    };

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={handleSubmit}>
                <FormLayout.Content>
                    <SifGuidePanel>
                        <BodyLong>{text('fraværIPeriode.StepInfo.1')}</BodyLong>
                        <BodyLong weight="semibold">{text('fraværIPeriode.StepInfo.1.b')}</BodyLong>
                        <BodyLong>{text('fraværIPeriode.StepInfo.2')}</BodyLong>
                        <ReadMore header={text('fraværIPeriode.StepInfo.3.header')}>
                            {text('fraværIPeriode.StepInfo.3.text')}
                        </ReadMore>
                    </SifGuidePanel>
                    {aktiviteter.map((aktivitet) => (
                        <FormLayout.Section key={aktivitet.id} title={aktivitet.navn}>
                            <ArbeidIPeriodeSpørsmål aktivitet={aktivitet} søknadsdatoer={søknadsdatoer} />
                        </FormLayout.Section>
                    ))}
                </FormLayout.Content>
            </SøknadStepForm>
            <Modal
                open={bekreftelse !== undefined}
                onClose={() => setBekreftelse(undefined)}
                header={{ heading: text('ingenFraværConfirmation.title') }}>
                <Modal.Body>
                    <Heading level="2" size="small" spacing>
                        {text('ingenFraværConfirmation.heading')}
                    </Heading>
                    <BodyLong spacing>{text('ingenFraværConfirmation.content')}</BodyLong>
                    <HStack gap="space-12">
                        <Button
                            type="button"
                            onClick={() => {
                                if (bekreftelse) {
                                    onSubmit(bekreftelse);
                                }
                                setBekreftelse(undefined);
                            }}>
                            {text('ingenFraværConfirmation.okLabel')}
                        </Button>
                        <Button type="button" variant="secondary" onClick={() => setBekreftelse(undefined)}>
                            {text('ingenFraværConfirmation.cancelLabel')}
                        </Button>
                    </HStack>
                </Modal.Body>
            </Modal>
        </SøknadStep>
    );
};
