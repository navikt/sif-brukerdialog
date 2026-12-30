import { AppText, useAppIntl } from '@app/i18n';
import { ExclamationmarkTriangleFillIcon } from '@navikt/aksel-icons';
import { HStack } from '@navikt/ds-react';
import { createSifFormComponents, SifInputGroup, useSifValidate, YesOrNo } from '@sif/rhf';
import { type Enkeltdato as DialogEnkeltdato, EnkeltdatoFormDialog, ModalFormAndList } from '@sif/soknad-forms';
import { ActionLink, ItemListDarkside } from '@sif/soknad-ui';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { capsFirstCharacter, dateFormatter } from '@sif/utils';
import { getStringValidator, getYesOrNoValidator } from '@sif/validation';
import { Controller, useForm } from 'react-hook-form';

import { ReisedagerInfo } from '../info/KursInfo';
import type { KursFormValues } from '../types';
import {
    getDatoerUtenforKursperioder,
    getMellomromMellomKursperioder,
    type KursperiodeFormValue,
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
    const { validateField } = useSifValidate('steg.kurs');
    const minDate = periods[0]?.fraOgMed;
    const maxDate = periods.at(-1)?.tilOgMed;
    const hasVisibleListError = Boolean(methods.formState.errors.reisedager);

    return (
        <>
            <YesOrNoQuestion
                name="reiserUtenforKursdager"
                legend={text('steg.kurs.reiserUtenforKursdager.label', {
                    antallPerioder: periods.length,
                })}
                description={<ReisedagerInfo />}
                validate={validateField('reiserUtenforKursdager', getYesOrNoValidator())}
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
                                        const utenfor = getDatoerUtenforKursperioder(
                                            value.map(({ dato }) => dato),
                                            periods,
                                        );
                                        return validateField('reisedager', () => validateEnkeltdatoer(value, periods), {
                                            antallDager: utenfor.length,
                                            dager: utenfor
                                                .map((dato) => dateFormatter.dayCompactDate(dato, locale))
                                                .join(', '),
                                        })(value);
                                    },
                                }}
                                render={({ field }) => {
                                    return (
                                        <SifInputGroup
                                            name="reisedager"
                                            legend={text('steg.kurs.reisedagerFormPart.modal.listTitle')}>
                                            <ModalFormAndList
                                                items={field.value}
                                                getItemId={(item) => item.id}
                                                addButtonLabel={
                                                    <AppText id="steg.kurs.reisedagerFormPart.modal.addLabel" />
                                                }
                                                onChange={(items) => field.onChange(items)}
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
                                                                            getDatoerUtenforKursperioder(
                                                                                [item.dato],
                                                                                periods,
                                                                            ).length > 0 && (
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
                                                        disabledDateRanges={getMellomromMellomKursperioder(periods)}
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
                                validate={validateField(
                                    'reisedagerBeskrivelse',
                                    getStringValidator({
                                        required: true,
                                        minLength: 5,
                                        maxLength: 250,
                                        disallowInvalidBackendCharacters: true,
                                    }),
                                    { antall: 250 },
                                )}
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
