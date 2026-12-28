import { AppText, useAppIntl } from '@app/i18n';
import { ExclamationmarkTriangleFillIcon } from '@navikt/aksel-icons';
import { HStack } from '@navikt/ds-react';
import { createSifFormComponents, SifInputGroup, YesOrNo } from '@sif/rhf';
import { type Enkeltdato as DialogEnkeltdato, EnkeltdatoFormDialog, ModalFormAndList } from '@sif/soknad-forms';
import { ActionLink, ItemListDarkside } from '@sif/soknad-ui';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { capsFirstCharacter, dateFormatter } from '@sif/utils';
import { getStringValidator } from '@sif/validation';
import { Controller, useForm } from 'react-hook-form';

import { ReisedagerInfo } from '../info/KursInfo';
import type { KursFormValues } from '../types';
import {
    isDateInRanges,
    isoDate,
    type KursperiodeFormValue,
    rangesToDisabledGaps,
    validateEnkeltdatoer,
} from '../utils';

const { Textarea, YesOrNoQuestion } = createSifFormComponents<KursFormValues>();

interface Props {
    methods: ReturnType<typeof useForm<KursFormValues>>;
    /** Ferdig utfylte kursperioder sortert på fraOgMed. */
    periods: KursperiodeFormValue[];
    answer: YesOrNo;
}

export const ReisedagerSpørsmål = ({ methods, periods, answer }: Props) => {
    const { locale, text } = useAppIntl();
    const minDate = periods.length > 0 ? isoDate(periods[0].fraOgMed) : undefined;
    const maxDate = periods.length > 0 ? isoDate(periods.at(-1)!.tilOgMed) : undefined;
    const hasVisibleListError = Boolean(methods.formState.errors.reisedager);
    const courseRanges = periods.map(({ fraOgMed, tilOgMed }) => ({ from: fraOgMed, to: tilOgMed }));

    return (
        <>
            <YesOrNoQuestion
                name="reiserUtenforKursdager"
                legend={text('steg.kurs.reiserUtenforKursdager.label', {
                    antallPerioder: periods.length,
                })}
                description={<ReisedagerInfo />}
                validate={(value) =>
                    value === YesOrNo.YES || value === YesOrNo.NO
                        ? undefined
                        : text('steg.kurs.validation.reiserUtenforKursdager.yesOrNoIsUnanswered')
                }
            />
            {answer === YesOrNo.YES && (
                <FormLayout.Panel bleedTop>
                    {minDate && maxDate ? (
                        <FormLayout.Questions>
                            <Controller
                                name="reisedager"
                                control={methods.control}
                                rules={{
                                    validate: (value) => {
                                        const error = validateEnkeltdatoer(value ?? [], periods);
                                        if (error === 'listIsEmpty') {
                                            return text('steg.kurs.validation.reisedager.listIsEmpty');
                                        }
                                        if (error === 'weekend') {
                                            return text('steg.kurs.validation.reisedager.weekend');
                                        }
                                        if (error === 'duplicateDate') {
                                            return text('steg.kurs.validation.reisedager.duplicateDate');
                                        }
                                        if (error === 'outsideKursperioder') {
                                            const outsideDates = (value ?? [])
                                                .map(({ dato }) => dato)
                                                .filter((dato) => !isDateInRanges(dato, courseRanges));
                                            return text('steg.kurs.validation.reisedager.outsideKursperioder', {
                                                antallDager: outsideDates.length,
                                                dager: outsideDates
                                                    .map((date) => dateFormatter.dayCompactDate(isoDate(date), locale))
                                                    .join(', '),
                                            });
                                        }
                                        return true;
                                    },
                                }}
                                render={({ field }) => {
                                    const dates: DialogEnkeltdato[] = (field.value ?? []).map((item) => ({
                                        id: item.id,
                                        dato: isoDate(item.dato),
                                    }));
                                    return (
                                        <SifInputGroup
                                            name="reisedager"
                                            legend={text('steg.kurs.reisedagerFormPart.modal.listTitle')}>
                                            <ModalFormAndList
                                                items={dates}
                                                getItemId={(item) => item.id}
                                                addButtonLabel={
                                                    <AppText id="steg.kurs.reisedagerFormPart.modal.addLabel" />
                                                }
                                                onChange={(items) =>
                                                    field.onChange(
                                                        items.map((item) => ({ id: item.id, dato: item.dato })),
                                                    )
                                                }
                                                listRenderer={({ items, onEdit, onDelete }) => (
                                                    <ItemListDarkside<DialogEnkeltdato>
                                                        items={items}
                                                        getItemId={(item) => item.id}
                                                        getItemTitle={(item) =>
                                                            capsFirstCharacter(
                                                                dateFormatter.dayCompactDate(item.dato, locale),
                                                            )
                                                        }
                                                        labelRenderer={(item) => {
                                                            const label = capsFirstCharacter(
                                                                dateFormatter.dayCompactDate(item.dato, locale),
                                                            );
                                                            return (
                                                                <ActionLink onClick={() => onEdit(item)}>
                                                                    <HStack gap="space-8" align="center">
                                                                        {label}
                                                                        {hasVisibleListError &&
                                                                            !isDateInRanges(
                                                                                item.dato,
                                                                                courseRanges,
                                                                            ) && (
                                                                                <>
                                                                                    <ExclamationmarkTriangleFillIcon
                                                                                        aria-hidden
                                                                                        style={{
                                                                                            color: 'var(--ax-text-danger-decoration)',
                                                                                        }}
                                                                                    />
                                                                                    <span className="aksel-sr-only">
                                                                                        <AppText id="steg.kurs.reisedager.utenforSøknadsperioden" />
                                                                                    </span>
                                                                                </>
                                                                            )}
                                                                    </HStack>
                                                                </ActionLink>
                                                            );
                                                        }}
                                                        onDelete={onDelete}
                                                    />
                                                )}
                                                dialogRenderer={({ item, allItems, isOpen, onSubmit, onCancel }) => (
                                                    <EnkeltdatoFormDialog
                                                        title={text('steg.kurs.reisedagerFormPart.modal.modalTitle')}
                                                        enkeltdato={item}
                                                        alleEnkeltdatoer={allItems}
                                                        minDate={minDate}
                                                        maxDate={maxDate}
                                                        disabledDateRanges={rangesToDisabledGaps(periods)}
                                                        disableWeekends
                                                        description={
                                                            <SifInfoCard>
                                                                <AppText id="steg.kurs.reisedagerFormPart.modal.modalDescription" />
                                                            </SifInfoCard>
                                                        }
                                                        isOpen={isOpen}
                                                        onValidSubmit={onSubmit}
                                                        onCancel={onCancel}
                                                    />
                                                )}
                                            />
                                        </SifInputGroup>
                                    );
                                }}
                            />
                            <Textarea
                                name="reisedagerBeskrivelse"
                                label={text('steg.kurs.reisedagerFormPart.reisedagerBeskrivelse.label')}
                                description={text('steg.kurs.reisedagerFormPart.reisedagerBeskrivelse.description')}
                                maxLength={250}
                                validate={(value) => {
                                    const error = getStringValidator({
                                        required: true,
                                        minLength: 5,
                                        maxLength: 250,
                                        disallowInvalidBackendCharacters: true,
                                    })(value);
                                    if (error === 'stringHasNoValue') {
                                        return text('steg.kurs.validation.reisedagerBeskrivelse.stringHasNoValue');
                                    }
                                    if (error === 'stringIsTooShort') {
                                        return text('steg.kurs.validation.reisedagerBeskrivelse.stringIsTooShort');
                                    }
                                    if (error === 'stringIsTooLong') {
                                        return text('steg.kurs.validation.reisedagerBeskrivelse.stringIsTooLong', {
                                            antall: 250,
                                        });
                                    }
                                    if (error === 'stringHasInvalidCharacters') {
                                        return text(
                                            'steg.kurs.validation.reisedagerBeskrivelse.stringHasInvalidCharacters',
                                        );
                                    }
                                    return undefined;
                                }}
                            />
                        </FormLayout.Questions>
                    ) : (
                        <SifInfoCard>
                            <AppText id="steg.kurs.reisedager.førPeriodeLagtTil" />
                        </SifInfoCard>
                    )}
                </FormLayout.Panel>
            )}
        </>
    );
};
