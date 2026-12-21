import { AppText, useAppIntl } from '@app/i18n';
import { PlusIcon, TrashIcon } from '@navikt/aksel-icons';
import { BodyLong, Button, Heading, ReadMore, VStack } from '@navikt/ds-react';
import { createSifFormComponents, SifInputGroup } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui/components';
import { dateFormatter, type ISODate } from '@sif/utils';
import { getISODateValidator } from '@sif/validation';
import { type Path, useFieldArray, useForm, useWatch } from 'react-hook-form';

import type { KursFormValues } from '../types';
import { focusInput, isoDate } from '../utils';

const { Datepicker } = createSifFormComponents<KursFormValues>();

interface Props {
    methods: ReturnType<typeof useForm<KursFormValues>>;
    minDate: ISODate;
    maxDate: ISODate;
}

export const KursdagerSpørsmål = ({ methods, minDate, maxDate }: Props) => {
    const { locale, text } = useAppIntl();
    const { fields, append, remove } = useFieldArray({
        control: methods.control,
        name: 'kursdager',
    });
    const days = useWatch({ control: methods.control, name: 'kursdager' }) ?? [];

    return (
        <SifInputGroup
            name="kursdager"
            legend={text('steg.kurs.enkeltdager.tittel')}
            description={
                <ReadMore header={text('steg.kurs.kursperioder.tekst.tittel')}>
                    <BodyLong>
                        <AppText id="steg.kurs.kursperioder.tekst.2" />
                    </BodyLong>
                </ReadMore>
            }>
            <VStack gap="space-16">
                {fields.map((field, index) => (
                    <FormLayout.Panel key={field.id}>
                        <VStack gap="space-8">
                            {fields.length > 1 && (
                                <Heading level="3" size="xsmall">
                                    <AppText id="steg.kurs.enkeltdager.dag.tittel" values={{ dagNr: index + 1 }} />
                                </Heading>
                            )}
                            <Datepicker
                                name={`kursdager.${index}.dato` as Path<KursFormValues>}
                                label={text('steg.kurs.kursdager.dato.label')}
                                minDate={minDate}
                                maxDate={maxDate}
                                disableWeekends
                                disabledDateRanges={days
                                    .filter((_, dayIndex) => dayIndex !== index)
                                    .filter((day) => day.dato)
                                    .map((day) => ({
                                        from: isoDate(day.dato as string),
                                        to: isoDate(day.dato as string),
                                    }))}
                                onChange={() => {
                                    if (methods.formState.submitCount > 0) {
                                        requestAnimationFrame(() => void methods.trigger('kursdager'));
                                    }
                                }}
                                validate={(value) => {
                                    const values = {
                                        dagNr: index + 1,
                                        harFlereDager: fields.length > 1,
                                    };
                                    const error = getISODateValidator({
                                        required: true,
                                        min: minDate,
                                        max: maxDate,
                                        onlyWeekdays: true,
                                    })(value);
                                    if (error === 'dateHasNoValue') {
                                        return text('steg.kurs.kursdager.dateHasNoValue', values);
                                    }
                                    if (error === 'dateHasInvalidFormat') {
                                        return text('steg.kurs.kursdager.dateHasInvalidFormat', values);
                                    }
                                    if (error === 'dateIsBeforeMin') {
                                        return text('@sifSoknadForms.enkeltdatoForm.validation.dato.dateIsBeforeMin', {
                                            dato: dateFormatter.compact(minDate, locale),
                                        });
                                    }
                                    if (error === 'dateIsAfterMax') {
                                        return text('@sifSoknadForms.enkeltdatoForm.validation.dato.dateIsAfterMax', {
                                            dato: dateFormatter.compact(maxDate, locale),
                                        });
                                    }
                                    if (error === 'dateIsNotWeekday') {
                                        return text('steg.kurs.kursdager.erHelgedag', values);
                                    }
                                    return days.some((day, dayIndex) => dayIndex !== index && day.dato === value)
                                        ? text('steg.kurs.kursdager.likeKursdager', values)
                                        : undefined;
                                }}
                            />
                            {fields.length > 1 && (
                                <div>
                                    <Button
                                        type="button"
                                        variant="tertiary"
                                        size="small"
                                        icon={<TrashIcon aria-hidden />}
                                        onClick={() => {
                                            remove(index);
                                            focusInput(
                                                `kursdager.${
                                                    index === fields.length - 1 ? Math.max(0, index - 1) : index
                                                }.dato`,
                                            );
                                        }}>
                                        <AppText
                                            id="kursdag.fjern.label"
                                            values={{ dagNr: index + 1, harFlereDager: true }}
                                        />
                                    </Button>
                                </div>
                            )}
                        </VStack>
                    </FormLayout.Panel>
                ))}
                <div>
                    <Button
                        type="button"
                        variant="secondary"
                        size="small"
                        icon={<PlusIcon aria-hidden />}
                        onClick={() => {
                            append({});
                            focusInput(`kursdager.${fields.length}.dato`);
                        }}>
                        <AppText id="steg.kurs.enkeltdager.leggTil.label" />
                    </Button>
                </div>
            </VStack>
        </SifInputGroup>
    );
};
