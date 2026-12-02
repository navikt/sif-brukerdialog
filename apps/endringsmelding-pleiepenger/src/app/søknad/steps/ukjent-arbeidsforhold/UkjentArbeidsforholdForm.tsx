import ArbeidsaktivitetBlock from '@app/components/arbeidsaktivitet-block/ArbeidsaktivitetBlock';
import IkkeAnsattMelding from '@app/components/ikke-ansatt-melding/IkkeAnsattMelding';
import InfoNormalarbeidstid from '@app/components/info-normalarbeidstid/InfoNormalarbeidstid';
import PersistStepFormValues from '@app/components/persist-step-form-values/PersistStepFormValues';
import { useOnValidSubmit } from '@app/hooks';
import { useAppIntl } from '@app/i18n';
import { StepId } from '@app/søknad/config/StepId';
import actionsCreator from '@app/søknad/context/action/actionCreator';
import { useStepFormValuesContext } from '@app/søknad/context/StepFormValuesContext';
import {
    ArbeidsaktivitetType,
    ArbeidsgiverMedAnsettelseperioder,
    SøknadContextState,
    UkjentArbeidsforholdSøknadsdata,
} from '@app/types';
import { lagreSøknadState } from '@app/utils/lagreSøknadState';
import { VStack } from '@navikt/ds-react';
import {
    FormikTimeInput,
    FormikYesOrNoQuestion,
    getIntlFormErrorHandler,
    getTypedFormComponents,
    ValidationError,
    YesOrNo,
} from '@navikt/sif-common-formik-ds';
import { FormLayout } from '@navikt/sif-common-ui';

import {
    getErAnsattValidator,
    getTimerPerUkeValidator,
    getUkjentArbeidsforholdSøknadsdataFromFormValues,
    getUkjentArbeidsforholdStepInitialValues,
} from './ukjentArbeidsforholdStepUtils';

export enum UkjentArbeidsgiverFormField {
    erAnsatt = 'erAnsatt',
    timerPerUke = 'timerPerUke',
}

export interface UkjentArbeidsforholdArbeidsgiverFormValues {
    [UkjentArbeidsgiverFormField.erAnsatt]?: YesOrNo;
    [UkjentArbeidsgiverFormField.timerPerUke]?:
        | Partial<{
              hours: string;
              minutes: string;
          }>
        | string;
}

export interface UkjentArbeidsforholdArbeidsgiverMap {
    [arbeidsgiverKey: string]: UkjentArbeidsforholdArbeidsgiverFormValues;
}

export interface UkjentArbeidsforholdFormValues {
    [UkjentArbeidsforholdFormFields.arbeidsforhold]: UkjentArbeidsforholdArbeidsgiverMap;
}

enum UkjentArbeidsforholdFormFields {
    arbeidsforhold = 'arbeidsforhold',
    'arbeidsforhold.erAnsatt' = 'erAnsatt',
    'arbeidsforhold.timerPerUke' = 'timerPerUke',
}

const { FormikWrapper, Form } = getTypedFormComponents<
    UkjentArbeidsforholdFormFields,
    UkjentArbeidsforholdFormValues,
    ValidationError
>();

interface Props {
    arbeidsgivere: ArbeidsgiverMedAnsettelseperioder[];
    arbeidsgivereIkkeISak: ArbeidsgiverMedAnsettelseperioder[];
    ukjentArbeidsforholdSøknadsdata?: UkjentArbeidsforholdSøknadsdata;
    stepId: StepId;
    goBack?: () => void;
}

const UkjentArbeidsforholdForm = ({
    stepId,
    goBack,
    arbeidsgivere,
    arbeidsgivereIkkeISak,
    ukjentArbeidsforholdSøknadsdata,
}: Props) => {
    const { text, intl } = useAppIntl();
    const { stepFormValues, clearStepFormValues } = useStepFormValuesContext();

    const onValidSubmitHandler = (values: UkjentArbeidsforholdFormValues) => {
        const ukjentArbeidsforhold = getUkjentArbeidsforholdSøknadsdataFromFormValues(values, arbeidsgivere);
        if (ukjentArbeidsforhold) {
            clearStepFormValues(stepId);
            return [actionsCreator.setSøknadUkjentArbeidsforhold(ukjentArbeidsforhold)];
        }
        return [];
    };

    const { handleSubmit, isSubmitting, submitButtonLabel } = useOnValidSubmit(
        onValidSubmitHandler,
        stepId,
        (state: SøknadContextState) => {
            return lagreSøknadState(state);
        },
    );
    const initialValues: UkjentArbeidsforholdFormValues = getUkjentArbeidsforholdStepInitialValues(
        ukjentArbeidsforholdSøknadsdata,
        stepFormValues?.ukjentArbeidsforhold,
        arbeidsgivereIkkeISak,
    );

    return (
        <FormikWrapper
            initialValues={initialValues}
            onSubmit={handleSubmit}
            renderForm={({ values }) => {
                return (
                    <>
                        <PersistStepFormValues stepId={stepId} />
                        <Form
                            formErrorHandler={getIntlFormErrorHandler(intl, 'ukjentArbeidsforholdForm')}
                            includeValidationSummary={true}
                            submitPending={isSubmitting}
                            submitButtonLabel={submitButtonLabel}
                            runDelayedFormValidation={true}
                            onBack={goBack}>
                            <VStack gap="space-32">
                                {arbeidsgivereIkkeISak.map((arbeidsgiver) => {
                                    const arbeidsgiverFieldName = `${UkjentArbeidsforholdFormFields.arbeidsforhold}.${arbeidsgiver.key}`;
                                    const arbeidsgiverValues = (values.arbeidsforhold || {})[arbeidsgiver.key];
                                    return (
                                        <div
                                            key={arbeidsgiver.key}
                                            data-testid={`ukjentArbeidsforhold_${arbeidsgiver.key}`}>
                                            <ArbeidsaktivitetBlock
                                                type={ArbeidsaktivitetType.arbeidstaker}
                                                navn={arbeidsgiver.navn}
                                                arbeidsgiver={arbeidsgiver}
                                                renderAsExpansionCard={false}>
                                                <FormLayout.Questions>
                                                    <FormikYesOrNoQuestion
                                                        name={`${arbeidsgiverFieldName}.${UkjentArbeidsgiverFormField.erAnsatt}`}
                                                        validate={getErAnsattValidator(arbeidsgiver.navn)}
                                                        legend={text('ukjentArbeidsforholdForm.erAnsatt.legend', {
                                                            navn: arbeidsgiver.navn,
                                                        })}
                                                    />
                                                    {arbeidsgiverValues.erAnsatt === YesOrNo.NO && (
                                                        <FormLayout.QuestionRelatedMessage>
                                                            <IkkeAnsattMelding />
                                                        </FormLayout.QuestionRelatedMessage>
                                                    )}
                                                    {arbeidsgiverValues.erAnsatt === YesOrNo.YES && (
                                                        <FormikTimeInput
                                                            name={`${arbeidsgiverFieldName}.${UkjentArbeidsgiverFormField.timerPerUke}`}
                                                            label={text('ukjentArbeidsforholdForm.timerPerUke.label', {
                                                                navn: arbeidsgiver.navn,
                                                            })}
                                                            description={<InfoNormalarbeidstid />}
                                                            maxHours={100}
                                                            compact={false}
                                                            validate={getTimerPerUkeValidator(arbeidsgiver.navn)}
                                                        />
                                                    )}
                                                </FormLayout.Questions>
                                            </ArbeidsaktivitetBlock>
                                        </div>
                                    );
                                })}
                            </VStack>
                        </Form>
                    </>
                );
            }}
        />
    );
};

export default UkjentArbeidsforholdForm;
