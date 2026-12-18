import { AppText, useAppIntl } from '@app/i18n';
import { AnnenForelderSituasjon, type AnnenForelderSituasjonSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { createSifFormComponents, datePickerUtils, useSifValidate, YesOrNo } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm } from '@sif/soknad-app';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { getISODateValidator, getRequiredFieldValidator, getYesOrNoValidator } from '@sif/validation';
import { useEffect } from 'react';

import {
    erPeriodeKortereEnn6Maneder,
    kanHaUkjentSluttdato,
    kreverBeskrivelse,
    situasjonBeskrivelseValidator,
    toAnnenForeldersSituasjonFormValues,
    toAnnenForeldersSituasjonSøknadsdata,
} from './annenForeldersSituasjonStegUtils';
import type { AnnenForeldersSituasjonFormValues } from './types';

const { Checkbox, DateRangePicker, RadioGroup, Textarea, YesOrNoQuestion } =
    createSifFormComponents<AnnenForeldersSituasjonFormValues>();
const stepId = SøknadStepId.ANNEN_FORELDERS_SITUASJON;

const situasjoner = [
    { situasjon: AnnenForelderSituasjon.SYKDOM, tekstKey: 'step.annenForeldrensSituasjon.grunn.sykdom' },
    {
        situasjon: AnnenForelderSituasjon.INNLAGT_I_HELSEINSTITUSJON,
        tekstKey: 'step.annenForeldrensSituasjon.grunn.innlagtIHelseinstitusjon',
    },
    { situasjon: AnnenForelderSituasjon.FENGSEL, tekstKey: 'step.annenForeldrensSituasjon.grunn.fengsel' },
    {
        situasjon: AnnenForelderSituasjon.UTØVER_VERNEPLIKT,
        tekstKey: 'step.annenForeldrensSituasjon.grunn.utøverVerneplikt',
    },
    { situasjon: AnnenForelderSituasjon.ANNET, tekstKey: 'step.annenForeldrensSituasjon.grunn.annet' },
] as const;

export const AnnenForeldersSituasjonSteg = () => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('annenForeldersSituasjonForm');
    const { methods, onSubmit } = useSøknadStepForm<
        AnnenForelderSituasjonSøknadsdata,
        AnnenForeldersSituasjonFormValues
    >({
        stepId,
        toFormValues: toAnnenForeldersSituasjonFormValues,
        toSøknadsdata: toAnnenForeldersSituasjonSøknadsdata,
    });
    const { clearErrors, setValue, watch } = methods;
    const situasjon = watch('situasjon');
    const periodeFom = watch('periodeFom');
    const periodeTom = watch('periodeTom');
    const vetIkkeTom = watch('vetIkkeTom') === true;
    const periodeMerEnn6Maneder = watch('periodeMerEnn6Maneder');
    const periodeFomIso = datePickerUtils.parseDatePickerValueToISODate(periodeFom);
    const periodeTomIso = datePickerUtils.parseDatePickerValueToISODate(periodeTom);

    useEffect(() => {
        if (!situasjon) {
            return;
        }
        if (!kreverBeskrivelse(situasjon)) {
            setValue('situasjonBeskrivelse', undefined);
        }
        if (!kanHaUkjentSluttdato(situasjon)) {
            setValue('vetIkkeTom', false);
            setValue('periodeMerEnn6Maneder', undefined);
        }
        clearErrors(['situasjonBeskrivelse', 'periodeFom', 'periodeTom', 'periodeMerEnn6Maneder']);
    }, [clearErrors, setValue, situasjon]);

    useEffect(() => {
        if (vetIkkeTom) {
            setValue('periodeTom', undefined);
            clearErrors('periodeTom');
        } else {
            setValue('periodeMerEnn6Maneder', undefined);
            clearErrors('periodeMerEnn6Maneder');
        }
    }, [clearErrors, setValue, vetIkkeTom]);

    const dateValidator =
        (field: 'fra' | 'til', validator: (value: string) => string | undefined) => (value: string) => {
            const error = validator(value);
            if (field === 'fra' && error === 'dateIsAfterMax') {
                return situasjon ? `fromDateIsAfterToDate.${situasjon}` : undefined;
            }
            if (field === 'til' && error === 'dateIsBeforeMin') {
                return situasjon ? `toDateIsBeforeFromDate.${situasjon}` : undefined;
            }
            return error && situasjon ? `${error}.${situasjon}` : error;
        };
    const viserKortPeriodeVarsel =
        !!periodeFom && !!periodeTom && !vetIkkeTom && erPeriodeKortereEnn6Maneder(periodeFom, periodeTom);

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit}>
                <FormLayout.Content>
                    <FormLayout.Guide>{text('step.annenForeldrensSituasjon.banner.1')}</FormLayout.Guide>
                    <FormLayout.Questions>
                        <RadioGroup
                            name="situasjon"
                            legend={text('step.annenForeldrensSituasjon.grunn.spm')}
                            radios={situasjoner.map(({ situasjon: value, tekstKey }) => ({
                                value,
                                label: text(tekstKey),
                            }))}
                            validate={validateField('annenForelderSituasjon', getRequiredFieldValidator())}
                        />

                        {situasjon === AnnenForelderSituasjon.ANNET && (
                            <FormLayout.QuestionRelatedMessage>
                                <SifInfoCard variant="info">
                                    <AppText id="step.annenForeldrensSituasjon.grunn.annet.info" />
                                </SifInfoCard>
                            </FormLayout.QuestionRelatedMessage>
                        )}

                        {situasjon && kreverBeskrivelse(situasjon) && (
                            <Textarea
                                name="situasjonBeskrivelse"
                                label={text('step.annenForeldrensSituasjon.beskrivelseAvSituasjonen.spm')}
                                minLength={5}
                                maxLength={1000}
                                validate={validateField(
                                    'annenForelderSituasjonBeskrivelse',
                                    situasjonBeskrivelseValidator,
                                    (errorCode) => {
                                        if (errorCode === 'stringIsTooShort') {
                                            return { min: 5 };
                                        }
                                        if (errorCode === 'stringIsTooLong') {
                                            return { maks: 1000 };
                                        }
                                    },
                                )}
                            />
                        )}

                        {situasjon && (
                            <>
                                <DateRangePicker
                                    name="periode"
                                    legend={text(`step.annenForeldrensSituasjon.periode.${situasjon}.spm`)}
                                    fromInputProps={{
                                        name: 'periodeFom',
                                        label: text('step.annenForeldrensSituasjon.periode.fra'),
                                        validate: validateField(
                                            'annenForelderPeriodeFom',
                                            dateValidator(
                                                'fra',
                                                getISODateValidator({
                                                    required: true,
                                                    max: periodeTomIso,
                                                }),
                                            ),
                                        ),
                                    }}
                                    toInputProps={{
                                        name: 'periodeTom',
                                        label: text('step.annenForeldrensSituasjon.periode.til'),
                                        inputDisabled: vetIkkeTom,
                                        validate: vetIkkeTom
                                            ? undefined
                                            : validateField(
                                                  'annenForelderPeriodeTom',
                                                  dateValidator(
                                                      'til',
                                                      getISODateValidator({
                                                          required: true,
                                                          min: periodeFomIso,
                                                      }),
                                                  ),
                                              ),
                                    }}
                                />

                                {kanHaUkjentSluttdato(situasjon) && (
                                    <FormLayout.QuestionBleedTop>
                                        <Checkbox name="vetIkkeTom">
                                            {text('step.annenForeldrensSituasjon.periode.checkboxVetIkkeTom')}
                                        </Checkbox>
                                    </FormLayout.QuestionBleedTop>
                                )}

                                {viserKortPeriodeVarsel && (
                                    <FormLayout.QuestionRelatedMessage>
                                        <SifInfoCard variant="info">
                                            {text('step.annenForeldrensSituasjon.advarsel.1')}
                                        </SifInfoCard>
                                    </FormLayout.QuestionRelatedMessage>
                                )}
                            </>
                        )}

                        {vetIkkeTom && (
                            <>
                                <YesOrNoQuestion
                                    name="periodeMerEnn6Maneder"
                                    legend={text('step.annenForeldrensSituasjon.erVarighetMerEnn6Maneder.spm')}
                                    validate={validateField('annenForelderPeriodeMer6Maneder', getYesOrNoValidator())}
                                />
                                {periodeMerEnn6Maneder === YesOrNo.NO && (
                                    <FormLayout.QuestionRelatedMessage>
                                        <SifInfoCard variant="info">
                                            {text('step.annenForeldrensSituasjon.advarsel.1')}
                                        </SifInfoCard>
                                    </FormLayout.QuestionRelatedMessage>
                                )}
                            </>
                        )}
                    </FormLayout.Questions>
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
