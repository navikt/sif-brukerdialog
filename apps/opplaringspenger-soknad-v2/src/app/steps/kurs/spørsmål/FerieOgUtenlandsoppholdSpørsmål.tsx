import { AppText, useAppIntl } from '@app/i18n';
import { createSifFormComponents, SifInputGroup, useSifValidate, YesOrNo } from '@sif/rhf';
import {
    FerieuttakListAndDialog,
    type Utenlandsopphold as DialogUtenlandsopphold,
    UtenlandsoppholdListAndDialog,
} from '@sif/soknad-forms';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { dateFormatter, getCountryName, type ISODate } from '@sif/utils';
import { getYesOrNoValidator } from '@sif/validation';
import { Controller, useForm } from 'react-hook-form';

import type { KursFormValues } from '../types';
import {
    getDatoerIPerioder,
    getDatoerUtenforKursperioder,
    getMellomromMellomKursperioder,
    type KursperiodeFormValue,
    validateDateRangesWithinKursperioder,
} from '../utils';

const { YesOrNoQuestion } = createSifFormComponents<KursFormValues>();

interface Props {
    methods: ReturnType<typeof useForm<KursFormValues>>;
    /** Ferdig utfylte kursperioder sortert på fraOgMed. */
    periods: KursperiodeFormValue[];
    fallbackMinDate: ISODate;
    fallbackMaxDate: ISODate;
    vacationAnswer: YesOrNo;
    foreignAnswer: YesOrNo;
}

export const FerieOgUtenlandsoppholdSpørsmål = ({
    methods,
    periods,
    fallbackMinDate,
    fallbackMaxDate,
    vacationAnswer,
    foreignAnswer,
}: Props) => {
    const { locale, text } = useAppIntl();
    const { validateField } = useSifValidate('steg.kurs');
    const minDate = periods[0]?.fraOgMed ?? fallbackMinDate;
    const maxDate = periods.at(-1)?.tilOgMed ?? fallbackMaxDate;
    const disabledDateRanges = getMellomromMellomKursperioder(periods);

    return (
        <>
            <YesOrNoQuestion
                name="skalTaUtFerieIPerioden"
                legend={text('steg.kurs.skalTaUtFerieIPerioden.label')}
                validate={validateField('skalTaUtFerieIPerioden', getYesOrNoValidator())}
            />
            {vacationAnswer === YesOrNo.YES && (
                <FormLayout.Panel bleedTop>
                    <Controller
                        name="ferieuttak"
                        control={methods.control}
                        rules={{
                            validate: (value) => {
                                if (value.length === 0) {
                                    return text('steg.kurs.validation.ferieuttak.listIsEmpty');
                                }
                                const utenfor = getDatoerUtenforKursperioder(getDatoerIPerioder(value), periods);
                                return utenfor.length > 0
                                    ? text('steg.kurs.validation.ferieuttak.outsideKursperioder', {
                                          dager: utenfor
                                              .map((dato) => dateFormatter.dayCompactDate(dato, locale))
                                              .join(', '),
                                      })
                                    : undefined;
                            },
                        }}
                        render={({ field }) => (
                            <SifInputGroup name="ferieuttak" legend={text('steg.kurs.ferie.listTitle')}>
                                <FerieuttakListAndDialog
                                    dialogTitle={text('steg.kurs.ferie.modalTitle')}
                                    ferieuttak={field.value.map(({ id, fraOgMed, tilOgMed }) => ({
                                        id,
                                        from: fraOgMed,
                                        to: tilOgMed,
                                    }))}
                                    minDate={minDate}
                                    maxDate={maxDate}
                                    disabledDateRanges={disabledDateRanges}
                                    addButtonLabel={<AppText id="steg.kurs.ferie.addLabel" />}
                                    dialogDescription={
                                        <SifInfoCard>
                                            <AppText id="steg.kurs.ferie.modalDescription" />
                                        </SifInfoCard>
                                    }
                                    onChange={(items) =>
                                        field.onChange(
                                            items.map(({ id, from, to }) => ({
                                                id,
                                                fraOgMed: from,
                                                tilOgMed: to,
                                            })),
                                        )
                                    }
                                />
                            </SifInputGroup>
                        )}
                    />
                </FormLayout.Panel>
            )}
            <YesOrNoQuestion
                name="skalOppholdeSegIUtlandetIPerioden"
                legend={text('steg.kurs.utenlandsopphold.spm')}
                validate={validateField('skalOppholdeSegIUtlandetIPerioden', getYesOrNoValidator())}
            />
            {foreignAnswer === YesOrNo.YES && (
                <FormLayout.Panel bleedTop>
                    <Controller
                        name="utenlandsoppholdIPerioden"
                        control={methods.control}
                        rules={{
                            validate: validateField('utenlandsoppholdIPerioden', (value) =>
                                validateDateRangesWithinKursperioder(value, periods),
                            ),
                        }}
                        render={({ field }) => {
                            const dialogValues: Array<Extract<DialogUtenlandsopphold, { type: 'enkel' }>> =
                                field.value.map((item) => ({
                                    type: 'enkel',
                                    id: item.id,
                                    fom: item.fraOgMed,
                                    tom: item.tilOgMed,
                                    landkode: item.landkode,
                                }));
                            return (
                                <SifInputGroup
                                    name="utenlandsoppholdIPerioden"
                                    legend={text('steg.kurs.utenlandsopphold.listTitle')}>
                                    <UtenlandsoppholdListAndDialog
                                        dialogTitle={text('steg.kurs.utenlandsopphold.modalTitle')}
                                        variant="enkel"
                                        opphold={dialogValues}
                                        minDate={minDate}
                                        maxDate={maxDate}
                                        disabledDateRanges={disabledDateRanges}
                                        addButtonLabel={<AppText id="steg.kurs.utenlandsopphold.addLabel" />}
                                        onChange={(items) =>
                                            field.onChange(
                                                items.map((item) => ({
                                                    id: item.id,
                                                    fraOgMed: item.fom,
                                                    tilOgMed: item.tom,
                                                    landkode: item.landkode,
                                                    landnavn: getCountryName(item.landkode, locale),
                                                })),
                                            )
                                        }
                                    />
                                </SifInputGroup>
                            );
                        }}
                    />
                </FormLayout.Panel>
            )}
        </>
    );
};
