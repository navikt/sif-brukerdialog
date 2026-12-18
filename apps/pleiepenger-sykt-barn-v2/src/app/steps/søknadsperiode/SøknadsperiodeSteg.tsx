import { useAppIntl } from '@app/i18n';
import { OmBarnetSøknadsdata } from '@app/types/OmBarnetSoknadsdata';
import { SøknadsperiodeSøknadsdata } from '@app/types/SøknadsperiodeSoknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { Box, ReadMore } from '@navikt/ds-react';
import { createSifFormComponents, datePickerUtils, SifInputGroup, useSifValidate, YesOrNo } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm, useStepData } from '@sif/soknad-app';
import { FerieuttakListAndDialog, UtenlandsoppholdListAndDialog } from '@sif/soknad-forms';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { getDate1YearAgo, getDate1YearFromNow, getDate3YearsAgo } from '@sif/utils';
import { getISODateRangeValidator, getYesOrNoValidator } from '@sif/validation';
import { useEffect } from 'react';
import { Controller } from 'react-hook-form';

import {
    cleanupSøknadsperiodeFormValues,
    toSøknadsperiodeFormValues,
    toSøknadsperiodeSøknadsdata,
} from './søknadsperiodeStegUtils';
import {
    getPeriodeMaksDato,
    getPeriodeMinDato,
    søkerKunHelgedager,
    validateFerieuttakIPerioden,
    validateUtenlandsoppholdIPerioden,
} from './søknadsperiodeValidation';
import { SøknadsperiodeFormValues } from './types';

const { DateRangePicker, YesOrNoQuestion } = createSifFormComponents<SøknadsperiodeFormValues>();
const stepId = SøknadStepId.SOKNADSPERIODE;

export const SøknadsperiodeSteg = () => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('søknadsperiodeForm');
    const { lagretData: omBarnet } = useStepData<OmBarnetSøknadsdata>(SøknadStepId.OPPLYSNINGER_OM_BARNET);
    const { methods, onSubmit } = useSøknadStepForm<SøknadsperiodeSøknadsdata, SøknadsperiodeFormValues>({
        stepId,
        toFormValues: toSøknadsperiodeFormValues,
        toSøknadsdata: toSøknadsperiodeSøknadsdata,
    });

    const periodeFra = methods.watch('periodeFra');
    const periodeTil = methods.watch('periodeTil');
    const skalOppholdeSegIUtlandetIPerioden = methods.watch('skalOppholdeSegIUtlandetIPerioden');
    const skalTaUtFerieIPerioden = methods.watch('skalTaUtFerieIPerioden');
    const utenlandsopphold = methods.watch('utenlandsoppholdIPerioden') ?? [];

    const fraOgMed = datePickerUtils.parseDatePickerValueToISODate(periodeFra);
    const tilOgMed = datePickerUtils.parseDatePickerValueToISODate(periodeTil);
    const søknadsperiode = {
        from: fraOgMed ?? getDate1YearAgo(),
        to: tilOgMed ?? getDate1YearFromNow(),
    };
    const barnetFødselsdato =
        omBarnet?.type === 'registrertBarn'
            ? omBarnet.registrertBarn.fødselsdato
            : omBarnet?.type === 'annetBarnUtenFnr'
              ? omBarnet.barnetsFødselsdato
              : undefined;
    const periodeMinDato = getPeriodeMinDato(barnetFødselsdato);
    const periodeMaksDato = getPeriodeMaksDato(fraOgMed);
    const bareHelgedager = søkerKunHelgedager(fraOgMed, tilOgMed);
    const visInfoOmUtenlandsopphold = utenlandsopphold.some(
        (opphold) => opphold.type === 'utenfor_eøs' && opphold.erBarnetInnlagt === true,
    );

    useEffect(() => {
        const cleanedValues = cleanupSøknadsperiodeFormValues(methods.getValues());
        methods.setValue('utenlandsoppholdIPerioden', cleanedValues.utenlandsoppholdIPerioden);
        methods.setValue('ferieuttakIPerioden', cleanedValues.ferieuttakIPerioden);
        if (skalOppholdeSegIUtlandetIPerioden !== YesOrNo.YES) {
            methods.clearErrors('utenlandsoppholdIPerioden');
        }
        if (skalTaUtFerieIPerioden !== YesOrNo.YES) {
            methods.clearErrors('ferieuttakIPerioden');
        }
    }, [skalOppholdeSegIUtlandetIPerioden, skalTaUtFerieIPerioden, methods]);

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit} submitDisabled={bareHelgedager}>
                <FormLayout.Content>
                    <DateRangePicker
                        name="søknadsperiode"
                        legend={text('steg.søknadsperiode.hvilketSøknadsperiode.spm')}
                        description={
                            <Box marginBlock="space-0 space-16">
                                <ReadMore header={text('steg.søknadsperiode.hvilketSøknadsperiode.info.tittel')}>
                                    <p>{text('steg.søknadsperiode.hvilketSøknadsperiode.info.1')}</p>
                                    <p>
                                        <strong>{text('steg.søknadsperiode.hvilketSøknadsperiode.info.2')}</strong>
                                        <br />
                                        {text('steg.søknadsperiode.hvilketSøknadsperiode.info.3')}
                                    </p>
                                </ReadMore>
                            </Box>
                        }
                        fromInputProps={{
                            name: 'periodeFra',
                            label: text('steg.søknadsperiode.hvilketSøknadsperiode.fom'),
                            minDate: periodeMinDato,
                            validate: validateField('periodeFra', (value) => {
                                const error = getISODateRangeValidator({
                                    required: true,
                                    min: periodeMinDato,
                                    toDate: tilOgMed,
                                }).validateFromDate(value);
                                return error === 'dateIsBeforeMin' &&
                                    barnetFødselsdato &&
                                    periodeMinDato !== getDate3YearsAgo()
                                    ? 'dateIsBeforeMin.fødselsdato'
                                    : error;
                            }),
                        }}
                        toInputProps={{
                            name: 'periodeTil',
                            label: text('steg.søknadsperiode.hvilketSøknadsperiode.tom'),
                            minDate: periodeMinDato,
                            maxDate: periodeMaksDato,
                            validate: validateField('periodeTil', (value) =>
                                getISODateRangeValidator({
                                    required: true,
                                    min: periodeMinDato,
                                    max: periodeMaksDato,
                                    fromDate: fraOgMed,
                                }).validateToDate(value),
                            ),
                        }}
                    />

                    {bareHelgedager && (
                        <FormLayout.QuestionRelatedMessage>
                            <SifInfoCard variant="warning">
                                {text('steg.søknadsperiode.søkerKunHelgedager.alert')}
                            </SifInfoCard>
                        </FormLayout.QuestionRelatedMessage>
                    )}

                    {!bareHelgedager && (
                        <FormLayout.Questions>
                            <YesOrNoQuestion
                                name="skalOppholdeSegIUtlandetIPerioden"
                                legend={text('steg.søknadsperiode.iUtlandetIPerioden.spm')}
                                validate={validateField('skalOppholdeSegIUtlandetIPerioden', getYesOrNoValidator())}
                            />

                            {skalOppholdeSegIUtlandetIPerioden === YesOrNo.YES && (
                                <FormLayout.Panel bleedTop>
                                    <Controller
                                        name="utenlandsoppholdIPerioden"
                                        control={methods.control}
                                        defaultValue={[]}
                                        rules={{
                                            validate: validateField('utenlandsoppholdIPerioden', (value) =>
                                                validateUtenlandsoppholdIPerioden(søknadsperiode, value ?? []),
                                            ),
                                        }}
                                        render={({ field }) => (
                                            <SifInputGroup<SøknadsperiodeFormValues>
                                                name="utenlandsoppholdIPerioden"
                                                legend={text('steg.søknadsperiode.iUtlandetIPerioden.listTitle')}>
                                                <UtenlandsoppholdListAndDialog
                                                    variant="utvidet"
                                                    opphold={field.value}
                                                    minDate={søknadsperiode.from}
                                                    maxDate={søknadsperiode.to}
                                                    addButtonLabel={text(
                                                        'steg.søknadsperiode.iUtlandetIPerioden.addLabel',
                                                    )}
                                                    onChange={field.onChange}
                                                />
                                            </SifInputGroup>
                                        )}
                                    />
                                </FormLayout.Panel>
                            )}

                            {visInfoOmUtenlandsopphold && (
                                <FormLayout.QuestionRelatedMessage>
                                    <SifInfoCard>{text('steg.søknadsperiode.veileder.utenlandsopphold')}</SifInfoCard>
                                </FormLayout.QuestionRelatedMessage>
                            )}

                            <YesOrNoQuestion
                                name="skalTaUtFerieIPerioden"
                                legend={text('steg.søknadsperiode.ferieuttakIPerioden.spm')}
                                validate={validateField('skalTaUtFerieIPerioden', getYesOrNoValidator())}
                            />

                            {skalTaUtFerieIPerioden === YesOrNo.YES && (
                                <FormLayout.Panel bleedTop>
                                    <Controller
                                        name="ferieuttakIPerioden"
                                        control={methods.control}
                                        defaultValue={[]}
                                        rules={{
                                            validate: validateField('ferieuttakIPerioden', (value) =>
                                                validateFerieuttakIPerioden(søknadsperiode, value ?? []),
                                            ),
                                        }}
                                        render={({ field }) => (
                                            <SifInputGroup<SøknadsperiodeFormValues>
                                                name="ferieuttakIPerioden"
                                                legend={text('steg.søknadsperiode.ferieuttakIPerioden.listTitle')}>
                                                <FerieuttakListAndDialog
                                                    ferieuttak={field.value}
                                                    minDate={søknadsperiode.from}
                                                    maxDate={søknadsperiode.to}
                                                    addButtonLabel={text(
                                                        'steg.søknadsperiode.ferieuttakIPerioden.addLabel',
                                                    )}
                                                    onChange={field.onChange}
                                                />
                                            </SifInputGroup>
                                        )}
                                    />
                                </FormLayout.Panel>
                            )}
                        </FormLayout.Questions>
                    )}
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
