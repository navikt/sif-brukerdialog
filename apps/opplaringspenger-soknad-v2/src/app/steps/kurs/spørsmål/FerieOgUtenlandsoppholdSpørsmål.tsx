import { AppText, useAppIntl } from '@app/i18n';
import { createSifFormComponents, SifInputGroup, YesOrNo } from '@sif/rhf';
import {
    FerieuttakListAndDialog,
    type Utenlandsopphold as DialogUtenlandsopphold,
    UtenlandsoppholdListAndDialog,
} from '@sif/soknad-forms';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { dateFormatter, getCountryName, type ISODate } from '@sif/utils';
import { Controller, useForm } from 'react-hook-form';

import type { KursFormValues } from '../types';
import {
    getDatesInRange,
    isDateInRanges,
    isoDate,
    type KursperiodeFormValue,
    rangesToDisabledGaps,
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
    const minDate = periods.length > 0 ? isoDate(periods[0].fraOgMed) : fallbackMinDate;
    const maxDate = periods.length > 0 ? isoDate(periods.at(-1)!.tilOgMed) : fallbackMaxDate;
    const courseRanges = periods.map(({ fraOgMed, tilOgMed }) => ({ from: fraOgMed, to: tilOgMed }));
    const disabledDateRanges = rangesToDisabledGaps(periods);

    return (
        <>
            <YesOrNoQuestion
                name="skalTaUtFerieIPerioden"
                legend={text('steg.kurs.skalTaUtFerieIPerioden.label')}
                validate={(value) =>
                    value === YesOrNo.YES || value === YesOrNo.NO
                        ? undefined
                        : text('steg.kurs.validation.skalTaUtFerieIPerioden.yesOrNoIsUnanswered')
                }
            />
            {vacationAnswer === YesOrNo.YES && (
                <FormLayout.Panel bleedTop>
                    <Controller
                        name="ferieuttak"
                        control={methods.control}
                        rules={{
                            validate: (value) => {
                                const items = value ?? [];
                                if (items.length === 0) {
                                    return text('steg.kurs.validation.ferieuttak.listIsEmpty');
                                }
                                const error = validateDateRangesWithinKursperioder(items, periods);
                                if (!error || error === 'invalidDate' || error === 'overlap') {
                                    return true;
                                }
                                const outsideDates = items
                                    .flatMap(({ fraOgMed, tilOgMed }) => getDatesInRange(fraOgMed, tilOgMed))
                                    .filter((date) => !isDateInRanges(date, courseRanges));
                                return text('steg.kurs.validation.ferieuttak.outsideKursperioder', {
                                    dager: outsideDates
                                        .map((date) => dateFormatter.dayCompactDate(isoDate(date), locale))
                                        .join(', '),
                                });
                            },
                        }}
                        render={({ field }) => (
                            <SifInputGroup name="ferieuttak" legend={text('steg.kurs.ferie.listTitle')}>
                                <FerieuttakListAndDialog
                                    dialogTitle={text('steg.kurs.ferie.modalTitle')}
                                    ferieuttak={field.value?.map((item) => ({
                                        id: item.id,
                                        from: isoDate(item.fraOgMed),
                                        to: isoDate(item.tilOgMed),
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
                validate={(value) =>
                    value === YesOrNo.YES || value === YesOrNo.NO
                        ? undefined
                        : text('steg.kurs.validation.skalOppholdeSegIUtlandetIPerioden.yesOrNoIsUnanswered')
                }
            />
            {foreignAnswer === YesOrNo.YES && (
                <FormLayout.Panel bleedTop>
                    <Controller
                        name="utenlandsoppholdIPerioden"
                        control={methods.control}
                        rules={{
                            validate: (value) => {
                                const items = value ?? [];
                                if (items.length === 0) {
                                    return text('steg.kurs.validation.utenlandsoppholdIPerioden.listIsEmpty');
                                }
                                const error = validateDateRangesWithinKursperioder(items, periods);
                                if (error === 'outsideKursperioder') {
                                    return text('steg.kurs.validation.utenlandsoppholdIPerioden.outsideKursperioder');
                                }
                                if (error === 'overlap') {
                                    return text('steg.kurs.validation.utenlandsoppholdIPerioden.overlap');
                                }
                                return true;
                            },
                        }}
                        render={({ field }) => {
                            const dialogValues: Array<Extract<DialogUtenlandsopphold, { type: 'enkel' }>> = (
                                field.value ?? []
                            ).map((item) => ({
                                type: 'enkel',
                                id: item.id,
                                fom: isoDate(item.fraOgMed),
                                tom: isoDate(item.tilOgMed),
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
