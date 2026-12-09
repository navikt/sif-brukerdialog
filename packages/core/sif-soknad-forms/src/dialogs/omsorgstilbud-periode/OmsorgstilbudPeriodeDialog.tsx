import { Button, Dialog } from '@navikt/ds-react';
import { createSifFormComponents, datePickerUtils, SifInputGroup, useSifValidate } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui/components';
import {
    DateDurationMap,
    DateRange,
    DurationWeekdays,
    getDateDurationMapFromDurationWeekdaysInDateRange,
    ISODate,
} from '@sif/utils';
import { getISODateRangeValidator, getTimeValidator } from '@sif/validation';
import { Controller, FormProvider, useForm } from 'react-hook-form';

import { TidFasteUkedagerInput } from '../../components/tid-faste-ukedager-input/TidFasteUkedagerInput';
import { SifSoknadFormsText, useSifSoknadFormsIntl } from '../../i18n';
import { validateOmsorgstilbudFasteDager } from './omsorgstilbudPeriodeUtils';

interface FormValues {
    fom?: string;
    tom?: string;
    tidFasteDager?: DurationWeekdays;
    tidFasteDagerGruppe?: boolean;
}

interface Props {
    periode: DateRange;
    onCancel: () => void;
    onSubmit: (dagerMedTid: DateDurationMap) => void;
}

const { DateRangePicker } = createSifFormComponents<FormValues>();
const formId = 'omsorgstilbudPeriodeForm';
const timePerDagValidator = getTimeValidator({
    max: { hours: 7, minutes: 30 },
    min: { hours: 0, minutes: 0 },
});

export const OmsorgstilbudPeriodeDialog = ({ periode, onCancel, onSubmit }: Props) => {
    const { text } = useSifSoknadFormsIntl();
    const { validateField } = useSifValidate('@sifSoknadForms.omsorgstilbudPeriodeForm');
    const methods = useForm<FormValues>();
    const parseDato = (field: 'fom' | 'tom') => datePickerUtils.parseDatePickerValueToISODate(methods.getValues(field));

    const handleValidSubmit = (values: FormValues) => {
        const from = datePickerUtils.parseDatePickerValueToISODate(values.fom) as ISODate;
        const to = datePickerUtils.parseDatePickerValueToISODate(values.tom) as ISODate;
        onSubmit(getDateDurationMapFromDurationWeekdaysInDateRange({ from, to }, values.tidFasteDager ?? {}));
    };

    return (
        <Dialog open onOpenChange={(open) => !open && onCancel()} size="small">
            <Dialog.Popup closeOnOutsideClick={false}>
                <Dialog.Header>
                    <Dialog.Title>
                        <SifSoknadFormsText id="@sifSoknadForms.omsorgstilbudPeriodeDialog.contentLabel" />
                    </Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                    <FormProvider {...methods}>
                        <form
                            id={formId}
                            noValidate
                            onSubmit={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                void methods.handleSubmit(handleValidSubmit)();
                            }}>
                            <FormLayout.Questions>
                                <DateRangePicker
                                    name="periode"
                                    legend={text('@sifSoknadForms.omsorgstilbudPeriodeForm.periode.legend')}
                                    fromInputProps={{
                                        name: 'fom',
                                        label: text('@sifSoknadForms.omsorgstilbudPeriodeForm.fraOgMed.label'),
                                        minDate: periode.from,
                                        maxDate: periode.to,
                                        disableWeekends: true,
                                        validate: validateField('fom', (value) =>
                                            getISODateRangeValidator({
                                                required: true,
                                                min: periode.from,
                                                max: periode.to,
                                                onlyWeekdays: true,
                                                toDate: parseDato('tom'),
                                            }).validateFromDate(value),
                                        ),
                                    }}
                                    toInputProps={{
                                        name: 'tom',
                                        label: text('@sifSoknadForms.omsorgstilbudPeriodeForm.tilOgMed.label'),
                                        minDate: periode.from,
                                        maxDate: periode.to,
                                        disableWeekends: true,
                                        validate: validateField('tom', (value) =>
                                            getISODateRangeValidator({
                                                required: true,
                                                min: periode.from,
                                                max: periode.to,
                                                onlyWeekdays: true,
                                                fromDate: parseDato('fom'),
                                            }).validateToDate(value),
                                        ),
                                    }}
                                />
                                <Controller
                                    name="tidFasteDagerGruppe"
                                    control={methods.control}
                                    rules={{
                                        validate: validateField('tidFasteDager.gruppe', () =>
                                            validateOmsorgstilbudFasteDager(methods.getValues('tidFasteDager')),
                                        ),
                                    }}
                                    render={() => (
                                        <SifInputGroup<FormValues>
                                            name="tidFasteDagerGruppe"
                                            legend={text(
                                                '@sifSoknadForms.omsorgstilbudPeriodeForm.tidFasteDager.label',
                                            )}>
                                            <TidFasteUkedagerInput<FormValues>
                                                name="tidFasteDager"
                                                validateDag={(dag, value) =>
                                                    validateField('tidFasteDager.tid', timePerDagValidator, { dag })(
                                                        value,
                                                    )
                                                }
                                            />
                                        </SifInputGroup>
                                    )}
                                />
                            </FormLayout.Questions>
                        </form>
                    </FormProvider>
                </Dialog.Body>
                <Dialog.Footer>
                    <Dialog.CloseTrigger>
                        <Button type="button" variant="secondary">
                            <SifSoknadFormsText id="@sifSoknadForms.omsorgstilbudPeriodeForm.cancelButtonLabel" />
                        </Button>
                    </Dialog.CloseTrigger>
                    <Button form={formId} type="submit">
                        <SifSoknadFormsText id="@sifSoknadForms.omsorgstilbudPeriodeForm.submitButtonLabel" />
                    </Button>
                </Dialog.Footer>
            </Dialog.Popup>
        </Dialog>
    );
};
