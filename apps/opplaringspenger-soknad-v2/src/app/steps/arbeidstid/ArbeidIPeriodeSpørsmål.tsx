import { type AppIntlShape, AppText, useAppIntl } from '@app/i18n';
import { JobberIPeriodeSvar, type Periode } from '@app/types/Soknadsdata';
import { Heading, VStack } from '@navikt/ds-react';
import { SifInputGroup, useSifValidate } from '@sif/rhf';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { durationToDecimalDuration, type ISODate } from '@sif/utils';
import { getRequiredFieldValidator } from '@sif/validation';
import { useEffect } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';

import { ArbeidIPeriodeUke } from './ArbeidIPeriodeUke';
import { RadioGroup } from './arbeidstidFormComponents';
import { getArbeidsuker } from './arbeidstidStegUtils';
import type { ArbeidstidAktivitet, ArbeidstidFormValues } from './types';

const getHvor = (aktivitet: ArbeidstidAktivitet, text: AppIntlShape['text']) => {
    switch (aktivitet.type) {
        case 'ANSATT':
            return text('arbeidstid.hosArbeidsgiver', { navn: aktivitet.navn });
        case 'FRILANSER':
            return text('arbeidstid.somFrilanser');
        case 'SELVSTENDIG':
            return text('arbeidstid.somSelvstendig');
    }
};

interface Props {
    aktivitet: ArbeidstidAktivitet;
    periode: Periode;
    datoer: ISODate[];
}

export const ArbeidIPeriodeSpørsmål = ({ aktivitet, periode, datoer }: Props) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('arbeidstidForm');
    const { control, watch, clearErrors, getFieldState, trigger } = useFormContext<ArbeidstidFormValues>();
    const prefix = `${aktivitet.fieldPrefix}.arbeidIPeriode` as const;
    const value = watch(prefix);
    const harDelvisFravær = value?.jobberIPerioden === JobberIPeriodeSvar.redusert;
    const hvor = getHvor(aktivitet, text);

    useEffect(() => {
        if (!harDelvisFravær) {
            clearErrors(`${prefix}.enkeltdager`);
        }
    }, [clearErrors, harDelvisFravær, prefix]);

    // Gruppefeltet endres aldri selv, så feilen må revalideres når dagene endres
    const enkeltdagerValue = useWatch({ control, name: `${prefix}.enkeltdager` });
    useEffect(() => {
        if (getFieldState(`${prefix}.enkeltdager`).error?.message) {
            void trigger(`${prefix}.enkeltdager`);
        }
    }, [enkeltdagerValue, getFieldState, prefix, trigger]);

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
            {harDelvisFravær && (
                <FormLayout.Panel bleedTop>
                    <FormLayout.Questions>
                        <SifInfoCard>
                            <VStack gap="space-4">
                                <Heading level="3" size="xsmall">
                                    <AppText id="fraværIPeriode.endring.tittel" />
                                </Heading>
                                <AppText id="fraværIPeriode.endring.info" />
                            </VStack>
                        </SifInfoCard>
                        <Controller
                            name={`${prefix}.enkeltdager`}
                            control={control}
                            defaultValue={{}}
                            rules={{
                                validate: (enkeltdager) =>
                                    Object.values(enkeltdager ?? {}).some(
                                        (duration) => !!duration && durationToDecimalDuration(duration) > 0,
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
                                    <VStack gap="space-32">
                                        {getArbeidsuker(periode, datoer).map((uke) => (
                                            <ArbeidIPeriodeUke
                                                key={uke.dager[uke.dager.length - 1].dato}
                                                uke={uke}
                                                fieldPrefix={aktivitet.fieldPrefix}
                                                hvor={hvor}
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
