import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui/components';
import { ISODate } from '@sif/utils';
import {
    getFødselsnummerValidator,
    getISODateValidator,
    getRequiredFieldValidator,
    getStringValidator,
} from '@sif/validation';
import { FormProvider, useForm } from 'react-hook-form';

import { useSifSoknadFormsIntl } from '../../i18n';
import { annetBarnToFormValues, formValuesToAnnetBarn } from './annetBarnUtils';
import { AnnetBarn, AnnetBarnFormValues, BarnType } from './index';

export interface AnnetBarnDialogFormConfig {
    disallowedFødselsnumre?: string[];
    aldersgrenseText?: string;
    showBarnTypeOptions?: boolean;
}

interface AnnetBarnDialogFormProps extends AnnetBarnDialogFormConfig {
    formId: string;
    annetBarn?: Partial<AnnetBarn>;
    minDate: ISODate;
    maxDate: ISODate;
    onValidSubmit: (values: AnnetBarn) => void;
}

enum AnnetBarnFormFields {
    fnr = 'fnr',
    fødselsdato = 'fødselsdato',
    navn = 'navn',
    type = 'type',
}

const { Datepicker, RadioGroup, TextField } = createSifFormComponents<AnnetBarnFormValues>();

const allowHnrInCurrentEnvironment = () => {
    if (typeof window === 'undefined') {
        return false;
    }

    const appSettings = (window as { appSettings?: Record<string, string | undefined> }).appSettings;
    const appVersion = appSettings?.APP_VERSION ?? appSettings?.SIF_PUBLIC_APP_VERSION;

    return appVersion === 'dev';
};

export const AnnetBarnDialogForm = ({
    formId,
    annetBarn,
    minDate,
    maxDate,
    disallowedFødselsnumre,
    aldersgrenseText,
    showBarnTypeOptions,
    onValidSubmit,
}: AnnetBarnDialogFormProps) => {
    const sifIntl = useSifSoknadFormsIntl();
    const { validateField } = useSifValidate('@sifSoknadForms.annetBarnForm');
    const methods = useForm<AnnetBarnFormValues>({
        defaultValues: annetBarn ? annetBarnToFormValues(annetBarn) : undefined,
    });

    const handleValidSubmit = (values: AnnetBarnFormValues): void => {
        onValidSubmit(formValuesToAnnetBarn(values, annetBarn?.id));
    };

    const tilgjengeligeFødselsnumre =
        annetBarn?.fnr && disallowedFødselsnumre
            ? disallowedFødselsnumre.filter((fnr) => fnr !== annetBarn.fnr)
            : disallowedFødselsnumre;

    return (
        <FormProvider {...methods}>
            <form
                id={formId}
                onSubmit={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    methods.handleSubmit(handleValidSubmit)();
                }}
                noValidate>
                <FormLayout.Content>
                    <FormLayout.Questions>
                        <TextField
                            name={AnnetBarnFormFields.navn}
                            label={sifIntl.text('@sifSoknadForms.annetBarn.form.navn')}
                            maxLength={100}
                            validate={validateField(
                                AnnetBarnFormFields.navn,
                                getStringValidator({ required: true, maxLength: 100 }),
                                (errorCode) => (errorCode === 'stringIsTooLong' ? { maks: 100 } : undefined),
                            )}
                        />

                        <Datepicker
                            name={AnnetBarnFormFields.fødselsdato}
                            label={
                                aldersgrenseText
                                    ? `${sifIntl.text('@sifSoknadForms.annetBarn.form.fødselsdato')} ${aldersgrenseText}`
                                    : sifIntl.text('@sifSoknadForms.annetBarn.form.fødselsdato')
                            }
                            minDate={minDate}
                            maxDate={maxDate}
                            dropdownCaption
                            validate={validateField(
                                AnnetBarnFormFields.fødselsdato,
                                getISODateValidator({
                                    required: true,
                                    min: minDate,
                                    max: maxDate,
                                }),
                                (errorCode) => {
                                    if (errorCode === 'dateIsBeforeMin') {
                                        return { dato: sifIntl.date(minDate, 'compact') };
                                    }
                                    if (errorCode === 'dateIsAfterMax') {
                                        return { dato: sifIntl.date(maxDate, 'compact') };
                                    }
                                },
                            )}
                        />

                        <TextField
                            name={AnnetBarnFormFields.fnr}
                            label={sifIntl.text('@sifSoknadForms.annetBarn.form.fnr')}
                            inputMode="numeric"
                            maxLength={11}
                            width="s"
                            validate={validateField(
                                AnnetBarnFormFields.fnr,
                                getFødselsnummerValidator({
                                    required: true,
                                    allowHnr: allowHnrInCurrentEnvironment(),
                                    disallowedValues: tilgjengeligeFødselsnumre,
                                }),
                            )}
                        />

                        {showBarnTypeOptions && (
                            <RadioGroup
                                name={AnnetBarnFormFields.type}
                                legend={sifIntl.text('@sifSoknadForms.annetBarn.form.årsak.spm')}
                                radios={[
                                    {
                                        label: sifIntl.text('@sifSoknadForms.annetBarn.form.årsak.FOSTERBARN'),
                                        value: BarnType.fosterbarn,
                                    },
                                    {
                                        label: sifIntl.text('@sifSoknadForms.annetBarn.form.årsak.ANNET'),
                                        value: BarnType.annet,
                                    },
                                ]}
                                validate={validateField(AnnetBarnFormFields.type, getRequiredFieldValidator())}
                            />
                        )}
                    </FormLayout.Questions>
                </FormLayout.Content>
            </form>
        </FormProvider>
    );
};
