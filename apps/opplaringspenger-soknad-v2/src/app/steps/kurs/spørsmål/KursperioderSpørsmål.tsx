import { AppText, useAppIntl } from '@app/i18n';
import { PlusIcon, TrashIcon } from '@navikt/aksel-icons';
import { BodyLong, Button, ReadMore, VStack } from '@navikt/ds-react';
import { createSifFormComponents, SifInputGroup } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui/components';
import { dateFormatter, type ISODate } from '@sif/utils';
import { getISODateRangeValidator, ValidateDateError, ValidateDateRangeError } from '@sif/validation';
import { useEffect } from 'react';
import { Controller, type Path, useFieldArray, useForm, useWatch } from 'react-hook-form';

import type { KursFormValues } from '../types';
import { focusInput, isoDate, isWeekendOnlyPeriod, validateKursperioder } from '../utils';

const { DateRangePicker } = createSifFormComponents<KursFormValues>();

interface Props {
    methods: ReturnType<typeof useForm<KursFormValues>>;
    minDate: ISODate;
    maxDate: ISODate;
}

export const KursperioderSpørsmål = ({ methods, minDate, maxDate }: Props) => {
    const { locale, text } = useAppIntl();
    const { fields, append, remove } = useFieldArray({
        control: methods.control,
        name: 'kursperioder',
    });
    const periods = useWatch({ control: methods.control, name: 'kursperioder' }) ?? [];

    useEffect(() => {
        if (methods.formState.submitCount === 0) {
            return;
        }
        periods.forEach(({ fraOgMed, tilOgMed }, index) => {
            if (fraOgMed || tilOgMed) {
                void methods.trigger([
                    `kursperioder.${index}.fraOgMed` as Path<KursFormValues>,
                    `kursperioder.${index}.tilOgMed` as Path<KursFormValues>,
                ]);
            }
        });
    }, [methods, periods, methods.formState.submitCount]);

    const getDateError = (
        felt: 'fom' | 'tom',
        index: number,
        error:
            | ReturnType<ReturnType<typeof getISODateRangeValidator>['validateFromDate']>
            | ReturnType<ReturnType<typeof getISODateRangeValidator>['validateToDate']>,
    ) => {
        const values = { periodeNr: index + 1, harFlerePerioder: fields.length > 1 };
        switch (error) {
            case ValidateDateError.dateHasNoValue:
            case ValidateDateError.dateHasInvalidFormat:
                return text(`steg.kurs.kursperioder.${felt}.${error}`, values);
            case ValidateDateError.dateIsBeforeMin:
                return text(`steg.kurs.kursperioder.${felt}.dateIsBeforeMin`, {
                    ...values,
                    dato: dateFormatter.compact(minDate, locale),
                });
            case ValidateDateError.dateIsAfterMax:
                return text(`steg.kurs.kursperioder.${felt}.dateIsAfterMax`, {
                    ...values,
                    dato: dateFormatter.compact(maxDate, locale),
                });
            case ValidateDateRangeError.fromDateIsAfterToDate:
                return text('steg.kurs.kursperioder.fom.fromDateIsAfterToDate', values);
            case ValidateDateRangeError.toDateIsBeforeFromDate:
                return text('steg.kurs.kursperioder.tom.toDateIsBeforeFromDate', values);
            case ValidateDateError.dateIsNotWeekday:
            case ValidateDateError.dateNotChanged:
            case undefined:
                return undefined;
        }
    };

    return (
        <Controller
            name="kursperioder"
            control={methods.control}
            rules={{
                validate: (value) =>
                    validateKursperioder(value ?? []) ? text('steg.kurs.validation.kursperioder.overlap') : true,
            }}
            render={() => (
                <SifInputGroup
                    name="kursperioder"
                    legend={text('steg.kurs.kursperioder.tittel')}
                    description={
                        <ReadMore header={text('steg.kurs.kursperioder.tekst.tittel')}>
                            <BodyLong>
                                <AppText id="steg.kurs.kursperioder.tekst.2" />
                            </BodyLong>
                        </ReadMore>
                    }>
                    <VStack gap="space-16">
                        {fields.map((field, index) => {
                            const current = periods[index];
                            const disabledRanges = periods
                                .filter(
                                    (period, itemIndex) => itemIndex !== index && period.fraOgMed && period.tilOgMed,
                                )
                                .map((period) => ({
                                    from: isoDate(period.fraOgMed as string),
                                    to: isoDate(period.tilOgMed as string),
                                }));
                            const fromField = `kursperioder.${index}.fraOgMed` as Path<KursFormValues>;
                            const toField = `kursperioder.${index}.tilOgMed` as Path<KursFormValues>;
                            return (
                                <FormLayout.Panel key={field.id}>
                                    <VStack gap="space-8">
                                        <DateRangePicker
                                            name={`kursperioder.${index}`}
                                            legend={text('steg.kurs.kursperioder.periode.tittel', {
                                                periodeNr: index + 1,
                                            })}
                                            hideLegend={fields.length === 1}
                                            fromInputProps={{
                                                name: fromField,
                                                label: text('steg.kurs.kursperioder.fom.label'),
                                                minDate,
                                                maxDate,
                                                disableWeekends: true,
                                                disabledDateRanges: disabledRanges,
                                                validate: (value) =>
                                                    getDateError(
                                                        'fom',
                                                        index,
                                                        getISODateRangeValidator({
                                                            required: true,
                                                            min: minDate,
                                                            max: maxDate,
                                                            toDate: current?.tilOgMed
                                                                ? isoDate(current.tilOgMed)
                                                                : undefined,
                                                        }).validateFromDate(value),
                                                    ),
                                            }}
                                            toInputProps={{
                                                name: toField,
                                                label: text('steg.kurs.kursperioder.tom.label'),
                                                minDate,
                                                maxDate,
                                                disableWeekends: true,
                                                disabledDateRanges: disabledRanges,
                                                validate: (value) => {
                                                    const fraOgMed = current?.fraOgMed;
                                                    const error = getDateError(
                                                        'tom',
                                                        index,
                                                        getISODateRangeValidator({
                                                            required: true,
                                                            min: minDate,
                                                            max: maxDate,
                                                            fromDate: fraOgMed ? isoDate(fraOgMed) : undefined,
                                                        }).validateToDate(value),
                                                    );
                                                    if (error) {
                                                        return error;
                                                    }
                                                    if (
                                                        fraOgMed &&
                                                        isWeekendOnlyPeriod({ fraOgMed, tilOgMed: value })
                                                    ) {
                                                        return fields.length === 1
                                                            ? text('steg.kurs.kursperioder.validation.helg.enPeriode')
                                                            : text(
                                                                  'steg.kurs.kursperioder.validation.helg.flerePerioder',
                                                                  {
                                                                      periodeNr: index + 1,
                                                                  },
                                                              );
                                                    }
                                                },
                                            }}
                                        />
                                        {fields.length > 1 && (
                                            <Button
                                                type="button"
                                                variant="tertiary"
                                                size="small"
                                                icon={<TrashIcon aria-hidden />}
                                                onClick={() => {
                                                    remove(index);
                                                    focusInput(
                                                        `kursperioder.${
                                                            index === fields.length - 1 ? Math.max(0, index - 1) : index
                                                        }.fraOgMed`,
                                                    );
                                                }}>
                                                <AppText
                                                    id="kursperiode.fjern.label"
                                                    values={{ periodeNr: index + 1, harFlerePerioder: true }}
                                                />
                                            </Button>
                                        )}
                                    </VStack>
                                </FormLayout.Panel>
                            );
                        })}
                        <div>
                            <Button
                                type="button"
                                variant="secondary"
                                size="small"
                                icon={<PlusIcon aria-hidden />}
                                onClick={() => {
                                    append({});
                                    focusInput(`kursperioder.${fields.length}.fraOgMed`);
                                }}>
                                <AppText id="steg.kurs.kursperioder.leggTil.label" />
                            </Button>
                        </div>
                    </VStack>
                </SifInputGroup>
            )}
        />
    );
};
