import { useAppContext } from '@app/context/AppContext';
import type { KursSøknadsdata, OmBarnetSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { PlusIcon, TrashIcon } from '@navikt/aksel-icons';
import { BodyLong, Button, Dialog, Heading, ReadMore, VStack } from '@navikt/ds-react';
import { createSifFormComponents, SifInputGroup, YesOrNo } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm, useStepData } from '@sif/soknad-app';
import { ModalFormAndList, useSifSoknadFormsIntl } from '@sif/soknad-forms';
import { ActionLink, ItemListDarkside, SifGuidePanel, SifInfoCard } from '@sif/soknad-ui';
import { FormLayout } from '@sif/soknad-ui/components';
import {
    dateFormatter,
    dateRangeFormatter,
    getCountryName,
    getDate1YearFromNow,
    getDate3YearsAgo,
    getDateRangesBetweenDateRangesWithinDateRange,
    getISOWeekdayFromISODate,
    isISODateString,
    type ISODate,
    ISODateToDate,
} from '@sif/utils';
import { getStringValidator } from '@sif/validation';
import { useEffect, useMemo } from 'react';
import { Controller, FormProvider, type Path, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { useIntl } from 'react-intl';

import { kursStegMessages_nb, kursStegMessages_nn } from './messages';
import type { Enkeltdato, Ferieuttak, KursFormValues, Kursperiode, Utenlandsopphold } from './types';
import {
    getDatesInRange,
    getKursDatoLimits,
    isDateInRanges,
    toKursFormValues,
    toKursSøknadsdata,
    validateDateRangesWithinKursperioder,
    validateEnkeltdatoer,
    validateKursdager,
    validateKursperioder,
} from './utils';

const stepId = SøknadStepId.KURS;
const { Combobox, DateRangePicker, Datepicker, RadioGroup, Textarea, YesOrNoQuestion } =
    createSifFormComponents<KursFormValues>();
const { DateRangePicker: DialogDateRangePicker, CountrySelect: DialogCountrySelect } =
    createSifFormComponents<RangeDialogValues>();
const { Datepicker: SingleDateDialogDatepicker } = createSifFormComponents<DateDialogValues>();

type KursMessageKey = keyof typeof kursStegMessages_nb;
type DateRangeValue = { from: ISODate; to: ISODate };
type RangeItem = { id: string; fraOgMed: string; tilOgMed: string };
type UtenlandsoppholdItem = Utenlandsopphold & { id: string };
type RangeDialogItem = RangeItem | UtenlandsoppholdItem;
type RangeDialogValues = { fraOgMed: string; tilOgMed: string; landkode: string };
type DateDialogValues = { dato: string };
const isoDate = (value: string): ISODate => value as ISODate;

const useKursText = () => {
    const intl = useIntl();
    return (id: KursMessageKey, values?: Record<string, string | number | boolean>) =>
        intl.formatMessage(
            {
                id,
                defaultMessage: (intl.locale === 'nn' ? kursStegMessages_nn : kursStegMessages_nb)[id],
            },
            values,
        );
};

const isoDateIsValid = (value: string): boolean => {
    return isISODateString(value) && !Number.isNaN(ISODateToDate(value).getTime());
};

const isWeekend = (value: string): boolean => {
    return isISODateString(value) && getISOWeekdayFromISODate(value) > 5;
};

const isWeekendOnlyPeriod = ({ fraOgMed, tilOgMed }: { fraOgMed: string; tilOgMed: string }): boolean => {
    const days = getDatesInRange(fraOgMed, tilOgMed);
    return isWeekend(fraOgMed) && isWeekend(tilOgMed) && days.length <= 2;
};

const focusInput = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.focus());

const rangesToDisabledGaps = (periods: Array<Pick<Kursperiode, 'fraOgMed' | 'tilOgMed'>>): DateRangeValue[] => {
    if (periods.length === 0) {
        return [];
    }
    const sorted = [...periods].sort((a, b) => a.fraOgMed.localeCompare(b.fraOgMed));
    return getDateRangesBetweenDateRangesWithinDateRange(
        isoDate(sorted[0].fraOgMed),
        isoDate(sorted[sorted.length - 1].tilOgMed),
        sorted.map(({ fraOgMed, tilOgMed }) => ({ from: isoDate(fraOgMed), to: isoDate(tilOgMed) })),
    );
};

const hasOverlap = (ranges: Array<{ from: string; to: string }>): boolean => {
    const sorted = [...ranges].sort((a, b) => a.from.localeCompare(b.from));
    return sorted.some((range, index) => index > 0 && range.from <= sorted[index - 1].to);
};

const CourseInfo = () => {
    const text = useKursText();
    return (
        <ReadMore header={text('steg.kurs.godkjentHelseinstitusjon.label')}>
            <BodyLong spacing>{text('steg.kurs.godkjentHelseinstitusjon.text.1')}</BodyLong>
            <BodyLong spacing>{text('steg.kurs.godkjentHelseinstitusjon.text.2')}</BodyLong>
            <BodyLong spacing>{text('steg.kurs.godkjentHelseinstitusjon.text.3')}</BodyLong>
            <Heading level="3" size="xsmall" as="div" spacing>
                {text('steg.kurs.godkjentHelseinstitusjon.text.4')}
            </Heading>
            <BodyLong>{text('steg.kurs.godkjentHelseinstitusjon.text.5')}</BodyLong>
        </ReadMore>
    );
};

const TravelInfo = () => {
    const text = useKursText();
    return (
        <ReadMore header={text('steg.kurs.reiserUtenforKursdager.info.tittel')}>
            <BodyLong spacing>{text('steg.kurs.reiserUtenforKursdager.info.tekst.1')}</BodyLong>
            <BodyLong spacing>{text('steg.kurs.reiserUtenforKursdager.info.tekst.2')}</BodyLong>
            <BodyLong>{text('steg.kurs.reiserUtenforKursdager.info.tekst.3')}</BodyLong>
        </ReadMore>
    );
};

const RangeDialog = ({
    kind,
    item,
    allItems,
    periods,
    fallbackMinDate,
    fallbackMaxDate,
    isOpen,
    onSubmit,
    onCancel,
}: {
    kind: 'ferie' | 'utenland';
    item?: RangeDialogItem;
    allItems?: RangeDialogItem[];
    periods: Array<Pick<Kursperiode, 'fraOgMed' | 'tilOgMed'>>;
    fallbackMinDate: string;
    fallbackMaxDate: string;
    isOpen: boolean;
    onSubmit: (item: RangeDialogItem) => void;
    onCancel: () => void;
}) => {
    const text = useKursText();
    const sifIntl = useSifSoknadFormsIntl();
    const formId = `kurs-${kind}-dialog-form`;
    const orderedPeriods = [...periods].sort((a, b) => a.fraOgMed.localeCompare(b.fraOgMed));
    const limits = useMemo(() => {
        const from = isoDate(orderedPeriods[0]?.fraOgMed ?? fallbackMinDate);
        const to = isoDate(orderedPeriods[orderedPeriods.length - 1]?.tilOgMed ?? fallbackMaxDate);
        return { minDate: from, maxDate: to };
    }, [fallbackMaxDate, fallbackMinDate, orderedPeriods]);
    const methods = useForm<RangeDialogValues>({
        defaultValues: item
            ? {
                  fraOgMed: item.fraOgMed,
                  tilOgMed: item.tilOgMed,
                  landkode: 'landkode' in item ? item.landkode : '',
              }
            : { fraOgMed: '', tilOgMed: '', landkode: '' },
    });
    const [fraOgMed, tilOgMed] = useWatch({
        control: methods.control,
        name: ['fraOgMed', 'tilOgMed'],
    });
    const otherItems = (allItems ?? [])
        .filter((other) => other.id !== item?.id)
        .map((other) => ({ from: isoDate(other.fraOgMed), to: isoDate(other.tilOgMed) }));
    const disabledRanges = [...rangesToDisabledGaps(periods), ...otherItems];
    const courseRanges = periods.map(({ fraOgMed: from, tilOgMed: to }) => ({ from, to }));

    useEffect(() => {
        if (!isOpen) {
            return;
        }
        methods.reset(
            item
                ? {
                      fraOgMed: item.fraOgMed,
                      tilOgMed: item.tilOgMed,
                      landkode: 'landkode' in item ? item.landkode : '',
                  }
                : { fraOgMed: '', tilOgMed: '', landkode: '' },
        );
    }, [isOpen, item, methods]);

    const validateDate = (field: 'fraOgMed' | 'tilOgMed', value: string): string | undefined => {
        const scope = kind === 'ferie' ? 'ferieuttakForm' : 'utenlandsoppholdForm';
        type SharedMessageKey = Parameters<typeof sifIntl.text>[0];
        if (!value) {
            return sifIntl.text(
                `@sifSoknadForms.${scope}.validation.${
                    field === 'fraOgMed' ? 'fom' : 'tom'
                }.dateHasNoValue` as SharedMessageKey,
            );
        }
        if (!isoDateIsValid(value)) {
            return sifIntl.text(
                `@sifSoknadForms.${scope}.validation.${
                    field === 'fraOgMed' ? 'fom' : 'tom'
                }.dateHasInvalidFormat` as SharedMessageKey,
            );
        }
        const from = field === 'fraOgMed' ? value : fraOgMed;
        const to = field === 'tilOgMed' ? value : tilOgMed;
        if (value < limits.minDate) {
            return sifIntl.text(
                `@sifSoknadForms.${scope}.validation.${
                    field === 'fraOgMed' ? 'fom' : 'tom'
                }.dateIsBeforeMin` as SharedMessageKey,
                { dato: dateFormatter.compact(isoDate(limits.minDate)) },
            );
        }
        if (value > limits.maxDate) {
            return sifIntl.text(
                `@sifSoknadForms.${scope}.validation.${
                    field === 'fraOgMed' ? 'fom' : 'tom'
                }.dateIsAfterMax` as SharedMessageKey,
                { dato: dateFormatter.compact(isoDate(limits.maxDate)) },
            );
        }
        if (from && to && from > to) {
            return sifIntl.text(
                `@sifSoknadForms.${scope}.validation.${
                    field === 'fraOgMed' ? 'fom.fromDateIsAfterToDate' : 'tom.toDateIsBeforeFromDate'
                }` as SharedMessageKey,
            );
        }
        if (from && to) {
            const range = { from, to };
            const chosenDates = getDatesInRange(from, to);
            if (
                (periods.length > 0 && chosenDates.some((date) => !isDateInRanges(date, courseRanges))) ||
                otherItems.some((other) => range.from <= other.to && range.to >= other.from)
            ) {
                const outsideDates = chosenDates.filter((date) => !isDateInRanges(date, courseRanges));
                return text(
                    kind === 'ferie'
                        ? 'steg.kurs.validation.ferieuttak.outsideKursperioder'
                        : 'steg.kurs.validation.utenlandsoppholdIPerioden.outsideKursperioder',
                    {
                        dager: outsideDates.map((date) => dateFormatter.dayCompactDate(isoDate(date))).join(', '),
                    },
                );
            }
        }
        return undefined;
    };

    if (!isOpen) {
        return null;
    }

    const formSubmit = (values: RangeDialogValues) => {
        const id = item?.id ?? crypto.randomUUID();
        if (kind === 'ferie') {
            onSubmit({ id, fraOgMed: values.fraOgMed, tilOgMed: values.tilOgMed });
        } else {
            const landkode = values.landkode;
            onSubmit({
                id,
                fraOgMed: values.fraOgMed,
                tilOgMed: values.tilOgMed,
                landkode,
                landnavn: getCountryName(landkode, sifIntl.locale),
            });
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()} size="small">
            <Dialog.Popup closeOnOutsideClick={false}>
                <Dialog.Header>
                    <Dialog.Title>
                        {kind === 'ferie'
                            ? text('steg.kurs.ferie.modalTitle')
                            : text('steg.kurs.utenlandsopphold.modalTitle')}
                    </Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                    <FormProvider {...methods}>
                        <form
                            id={formId}
                            onSubmit={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                void methods.handleSubmit(formSubmit)();
                            }}
                            noValidate>
                            <FormLayout.Content>
                                {kind === 'ferie' && (
                                    <SifInfoCard>{text('steg.kurs.ferie.modalDescription')}</SifInfoCard>
                                )}
                                <FormLayout.Questions>
                                    <DialogDateRangePicker
                                        name="oppholdsperiode"
                                        legend={sifIntl.text(
                                            kind === 'ferie'
                                                ? '@sifSoknadForms.ferieuttak.form.tidsperiode.legend'
                                                : '@sifSoknadForms.utenlandsopphold.form.tidsperiode.legend',
                                        )}
                                        fromInputProps={{
                                            name: 'fraOgMed',
                                            label: sifIntl.text(
                                                kind === 'ferie'
                                                    ? '@sifSoknadForms.ferieuttak.form.fom.label'
                                                    : '@sifSoknadForms.utenlandsopphold.form.fom.label',
                                            ),
                                            minDate: limits.minDate,
                                            maxDate: limits.maxDate,
                                            disabledDateRanges: disabledRanges,
                                            validate: (value) => validateDate('fraOgMed', value),
                                        }}
                                        toInputProps={{
                                            name: 'tilOgMed',
                                            label: sifIntl.text(
                                                kind === 'ferie'
                                                    ? '@sifSoknadForms.ferieuttak.form.tom.label'
                                                    : '@sifSoknadForms.utenlandsopphold.form.tom.label',
                                            ),
                                            minDate: limits.minDate,
                                            maxDate: limits.maxDate,
                                            disabledDateRanges: disabledRanges,
                                            validate: (value) => validateDate('tilOgMed', value),
                                        }}
                                    />
                                    {kind === 'utenland' && (
                                        <DialogCountrySelect
                                            name="landkode"
                                            label={sifIntl.text('@sifSoknadForms.utenlandsopphold.form.land.label')}
                                            validate={(value) =>
                                                value
                                                    ? undefined
                                                    : sifIntl.text(
                                                          '@sifSoknadForms.utenlandsoppholdForm.validation.landkode.noValue',
                                                      )
                                            }
                                        />
                                    )}
                                </FormLayout.Questions>
                            </FormLayout.Content>
                        </form>
                    </FormProvider>
                </Dialog.Body>
                <Dialog.Footer>
                    <Dialog.CloseTrigger>
                        <Button type="button" variant="secondary">
                            {text('steg.kurs.dialog.cancel')}
                        </Button>
                    </Dialog.CloseTrigger>
                    <Button form={formId} type="submit">
                        {text('steg.kurs.dialog.submit')}
                    </Button>
                </Dialog.Footer>
            </Dialog.Popup>
        </Dialog>
    );
};

const RangeList = ({
    kind,
    title,
    addLabel,
    items,
    onChange,
    periods,
    fallbackMinDate,
    fallbackMaxDate,
}: {
    kind: 'ferie' | 'utenland';
    title: string;
    addLabel: string;
    items: RangeDialogItem[];
    onChange: (items: RangeDialogItem[]) => void;
    periods: Array<Pick<Kursperiode, 'fraOgMed' | 'tilOgMed'>>;
    fallbackMinDate: string;
    fallbackMaxDate: string;
}) => {
    const intl = useIntl();
    return (
        <SifInputGroup name={kind === 'ferie' ? 'ferieuttak' : 'utenlandsoppholdIPerioden'} legend={title}>
            <ModalFormAndList
                items={items}
                getItemId={(item) => item.id}
                addButtonLabel={addLabel}
                onChange={onChange}
                listRenderer={({ items: listItems, onEdit, onDelete }) => (
                    <ItemListDarkside<RangeDialogItem>
                        items={listItems}
                        getItemId={(item) => item.id}
                        getItemTitle={(item) => {
                            const range = dateRangeFormatter.compact({
                                from: isoDate(item.fraOgMed),
                                to: isoDate(item.tilOgMed),
                            });
                            return 'landkode' in item
                                ? `${range}: ${getCountryName(item.landkode, intl.locale)}`
                                : range;
                        }}
                        labelRenderer={(item) => (
                            <ActionLink onClick={() => onEdit(item)}>
                                {'landkode' in item
                                    ? `${dateRangeFormatter.compact({
                                          from: isoDate(item.fraOgMed),
                                          to: isoDate(item.tilOgMed),
                                      })}: ${getCountryName(item.landkode, intl.locale)}`
                                    : dateRangeFormatter.compact({
                                          from: isoDate(item.fraOgMed),
                                          to: isoDate(item.tilOgMed),
                                      })}
                            </ActionLink>
                        )}
                        onDelete={onDelete}
                    />
                )}
                dialogRenderer={(props) => (
                    <RangeDialog
                        kind={kind}
                        periods={periods}
                        fallbackMinDate={fallbackMinDate}
                        fallbackMaxDate={fallbackMaxDate}
                        {...props}
                    />
                )}
            />
        </SifInputGroup>
    );
};

const SingleDateDialog = ({
    item,
    allItems,
    periods,
    isOpen,
    onSubmit,
    onCancel,
}: {
    item?: Enkeltdato;
    allItems?: Enkeltdato[];
    periods: Array<Pick<Kursperiode, 'fraOgMed' | 'tilOgMed'>>;
    isOpen: boolean;
    onSubmit: (item: Enkeltdato) => void;
    onCancel: () => void;
}) => {
    const text = useKursText();
    const sifIntl = useSifSoknadFormsIntl();
    const formId = 'kurs-reisedag-dialog-form';
    const orderedPeriods = [...periods].sort((a, b) => a.fraOgMed.localeCompare(b.fraOgMed));
    const minDate = isoDate(orderedPeriods[0]?.fraOgMed ?? getDate3YearsAgo());
    const maxDate = isoDate(orderedPeriods[orderedPeriods.length - 1]?.tilOgMed ?? getDate1YearFromNow());
    const methods = useForm<DateDialogValues>({
        defaultValues: item ? { dato: item.dato } : { dato: '' },
    });
    const courseRanges = periods.map(({ fraOgMed, tilOgMed }) => ({ from: fraOgMed, to: tilOgMed }));
    const disabledRanges = [
        ...rangesToDisabledGaps(periods),
        ...(allItems ?? [])
            .filter((other) => other.id !== item?.id)
            .map(({ dato: date }) => ({ from: isoDate(date), to: isoDate(date) })),
    ];

    useEffect(() => {
        if (isOpen) {
            methods.reset(item ? { dato: item.dato } : { dato: '' });
        }
    }, [isOpen, item, methods]);

    if (!isOpen) {
        return null;
    }
    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()} size="small">
            <Dialog.Popup closeOnOutsideClick={false}>
                <Dialog.Header>
                    <Dialog.Title>{text('steg.kurs.reisedagerFormPart.modal.modalTitle')}</Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                    <FormProvider {...methods}>
                        <form
                            id={formId}
                            onSubmit={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                void methods.handleSubmit((values) => {
                                    if (
                                        !values.dato ||
                                        !isoDateIsValid(values.dato) ||
                                        isWeekend(values.dato) ||
                                        !isDateInRanges(values.dato, courseRanges) ||
                                        (allItems ?? []).some(
                                            (other) => other.id !== item?.id && other.dato === values.dato,
                                        )
                                    ) {
                                        methods.setError('dato', {
                                            type: 'validate',
                                            message: text('steg.kurs.validation.reisedager.outsideKursperioder', {
                                                antallDager: 1,
                                                dager: dateFormatter.dayCompactDate(isoDate(values.dato)),
                                            }),
                                        });
                                        return;
                                    }
                                    onSubmit({ id: item?.id ?? crypto.randomUUID(), dato: values.dato });
                                })();
                            }}
                            noValidate>
                            <FormLayout.Content>
                                <SifInfoCard>{text('steg.kurs.reisedagerFormPart.modal.modalDescription')}</SifInfoCard>
                                <SingleDateDialogDatepicker
                                    name="dato"
                                    label={sifIntl.text('@sifSoknadForms.enkeltdato.form.dato.label')}
                                    minDate={minDate}
                                    maxDate={maxDate}
                                    disableWeekends
                                    disabledDateRanges={disabledRanges}
                                    validate={(value) => {
                                        if (!value || !isoDateIsValid(value)) {
                                            return text('steg.kurs.validation.reisedager.listIsEmpty');
                                        }
                                        if (isWeekend(value)) {
                                            return text('steg.kurs.validation.reisedager.weekend');
                                        }
                                        if (!isDateInRanges(value, courseRanges)) {
                                            return text('steg.kurs.validation.reisedager.outsideKursperioder', {
                                                antallDager: 1,
                                                dager: dateFormatter.dayCompactDate(isoDate(value)),
                                            });
                                        }
                                        return undefined;
                                    }}
                                />
                            </FormLayout.Content>
                        </form>
                    </FormProvider>
                </Dialog.Body>
                <Dialog.Footer>
                    <Dialog.CloseTrigger>
                        <Button type="button" variant="secondary">
                            {text('steg.kurs.dialog.cancel')}
                        </Button>
                    </Dialog.CloseTrigger>
                    <Button form={formId} type="submit">
                        {text('steg.kurs.dialog.submit')}
                    </Button>
                </Dialog.Footer>
            </Dialog.Popup>
        </Dialog>
    );
};

const TravelDays = ({
    periods,
    items,
    onChange,
}: {
    periods: Array<Pick<Kursperiode, 'fraOgMed' | 'tilOgMed'>>;
    items: Enkeltdato[];
    onChange: (items: Enkeltdato[]) => void;
}) => {
    const text = useKursText();
    return (
        <SifInputGroup name="reisedager" legend={text('steg.kurs.reisedagerFormPart.modal.listTitle')}>
            <ModalFormAndList
                items={items}
                getItemId={(item) => item.id}
                addButtonLabel={text('steg.kurs.reisedagerFormPart.modal.addLabel')}
                onChange={onChange}
                listRenderer={({ items: dates, onEdit, onDelete }) => (
                    <ItemListDarkside<Enkeltdato>
                        items={dates}
                        getItemId={(item) => item.id}
                        getItemTitle={(item) =>
                            dateRangeFormatter.compact({ from: isoDate(item.dato), to: isoDate(item.dato) })
                        }
                        labelRenderer={(item) => (
                            <ActionLink onClick={() => onEdit(item)}>
                                {dateRangeFormatter.compact({
                                    from: isoDate(item.dato),
                                    to: isoDate(item.dato),
                                })}
                            </ActionLink>
                        )}
                        onDelete={onDelete}
                    />
                )}
                dialogRenderer={(props) => <SingleDateDialog periods={periods} {...props} />}
            />
        </SifInputGroup>
    );
};

export const KursSteg = () => {
    const { institusjoner } = useAppContext();
    const { methods, onSubmit } = useSøknadStepForm<KursSøknadsdata, KursFormValues>({
        stepId,
        toFormValues: toKursFormValues,
        toSøknadsdata: toKursSøknadsdata,
    });
    return (
        <KursStegFormWithForm
            methods={methods}
            onSubmit={onSubmit}
            institusjoner={institusjoner.map((institusjon) => institusjon.navn)}
        />
    );
};

const KursStegFormWithForm = ({
    methods,
    onSubmit,
    institusjoner,
}: {
    methods: ReturnType<typeof useForm<KursFormValues>>;
    onSubmit: (values: KursFormValues) => void;
    institusjoner: string[];
}) => {
    const text = useKursText();
    const {
        fields: periodFields,
        append: appendPeriod,
        remove: removePeriod,
    } = useFieldArray({
        control: methods.control,
        name: 'kursperioder',
    });
    const {
        fields: dayFields,
        append: appendDay,
        remove: removeDay,
    } = useFieldArray({
        control: methods.control,
        name: 'kursdager',
    });
    const mode = useWatch({ control: methods.control, name: 'modus' });
    const coursePeriods = useWatch({ control: methods.control, name: 'kursperioder' }) ?? [];
    const courseDays = useWatch({ control: methods.control, name: 'kursdager' }) ?? [];
    const coursePeriodValues = coursePeriods
        .filter((period): period is { fraOgMed: string; tilOgMed: string } =>
            Boolean(period.fraOgMed && period.tilOgMed),
        )
        .sort((a, b) => a.fraOgMed.localeCompare(b.fraOgMed));
    const { lagretData: omBarnet } = useStepData<OmBarnetSøknadsdata>(SøknadStepId.OM_BARNET);
    const barnetsFødselsdato =
        omBarnet?.type === 'registrerteBarn'
            ? omBarnet.registrertBarn.fødselsdato
            : omBarnet?.type === 'annetBarnUtenFnr'
              ? omBarnet.barnetsFødselsdato
              : undefined;
    const dateLimits = getKursDatoLimits(barnetsFødselsdato);
    const periodEnvelope = useMemo(() => {
        const sorted = [...coursePeriodValues].sort((a, b) => a.fraOgMed.localeCompare(b.fraOgMed));
        if (!sorted.length) {
            return undefined;
        }
        return { from: sorted[0].fraOgMed, to: sorted[sorted.length - 1].tilOgMed };
    }, [coursePeriodValues]);
    const selectedVacation = useWatch({ control: methods.control, name: 'ferieuttak' }) ?? [];
    const selectedForeignStays = useWatch({ control: methods.control, name: 'utenlandsoppholdIPerioden' }) ?? [];
    const selectedTravelDays = useWatch({ control: methods.control, name: 'reisedager' }) ?? [];
    const travelAnswer = useWatch({ control: methods.control, name: 'reiserUtenforKursdager' });
    const vacationAnswer = useWatch({ control: methods.control, name: 'skalTaUtFerieIPerioden' });
    const foreignAnswer = useWatch({ control: methods.control, name: 'skalOppholdeSegIUtlandetIPerioden' });

    useEffect(() => {
        if (mode === 'ENKELTDAG') {
            methods.setValue('kursperioder', [{}]);
            methods.setValue('reiserUtenforKursdager', YesOrNo.UNANSWERED);
            methods.setValue('reisedager', []);
            methods.setValue('reisedagerBeskrivelse', '');
            methods.setValue('skalTaUtFerieIPerioden', YesOrNo.UNANSWERED);
            methods.setValue('ferieuttak', []);
            methods.setValue('skalOppholdeSegIUtlandetIPerioden', YesOrNo.UNANSWERED);
            methods.setValue('utenlandsoppholdIPerioden', []);
        } else if (mode === 'PERIODE') {
            methods.setValue('kursdager', [{}]);
        }
    }, [methods, mode]);

    useEffect(() => {
        if (travelAnswer !== YesOrNo.YES) {
            methods.setValue('reisedager', []);
            methods.setValue('reisedagerBeskrivelse', '');
            methods.clearErrors(['reisedager', 'reisedagerBeskrivelse']);
        }
        if (vacationAnswer !== YesOrNo.YES) {
            methods.setValue('ferieuttak', []);
            methods.clearErrors('ferieuttak');
        }
        if (foreignAnswer !== YesOrNo.YES) {
            methods.setValue('utenlandsoppholdIPerioden', []);
            methods.clearErrors('utenlandsoppholdIPerioden');
        }
    }, [foreignAnswer, methods, travelAnswer, vacationAnswer]);

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit}>
                <FormLayout.Content>
                    <SifGuidePanel>
                        <BodyLong spacing>{text('steg.kurs.counsellorPanel.avsnitt.1')}</BodyLong>
                        <BodyLong>{text('steg.kurs.counsellorPanel.avsnitt.2')}</BodyLong>
                        <CourseInfo />
                    </SifGuidePanel>
                    <FormLayout.Questions>
                        <Combobox
                            name="kursholder"
                            label={text('steg.kurs.opplæringsinstitusjon.label')}
                            options={institusjoner}
                            allowNewValues
                            shouldAutocomplete={false}
                            maxLength={90}
                            minLength={2}
                            validate={(value) => {
                                if (!value?.trim()) {
                                    return text('steg.kurs.validation.opplæringsinstitusjon.stringHasNoValue');
                                }
                                if (value.trim().length < 2) {
                                    return text('steg.kurs.validation.opplæringsinstitusjon.stringIsTooShort');
                                }
                                return undefined;
                            }}
                            description={
                                <ReadMore header={text('steg.kurs.opplæringsinstitusjon.readMore.header')}>
                                    {text('steg.kurs.opplæringsinstitusjon.readMore.content')}
                                </ReadMore>
                            }
                        />
                        <RadioGroup
                            name="modus"
                            legend={text('steg.kurs.enkeltdagEllerPeriode.spm')}
                            description={text('steg.kurs.enkeltdagEllerPeriode.description')}
                            radios={[
                                { label: text('steg.kurs.enkeltdagEllerPeriode.enkeltdag'), value: 'ENKELTDAG' },
                                { label: text('steg.kurs.enkeltdagEllerPeriode.periode'), value: 'PERIODE' },
                            ]}
                            validate={(value) =>
                                value ? undefined : text('steg.kurs.validation.enkeltdagEllerPeriode.noValue')
                            }
                        />
                        {mode === 'PERIODE' && (
                            <>
                                <Controller
                                    name="kursperioder"
                                    control={methods.control}
                                    rules={{
                                        validate: (value) => {
                                            const error = validateKursperioder(value ?? []);
                                            if (error === 'invalidDate' || error === 'weekendOnly') {
                                                return true;
                                            }
                                            return error
                                                ? text(`steg.kurs.validation.kursperioder.${error}` as KursMessageKey)
                                                : true;
                                        },
                                    }}
                                    render={() => (
                                        <SifInputGroup
                                            name="kursperioder"
                                            legend={text('steg.kurs.kursperioder.tittel')}
                                            description={
                                                <ReadMore header={text('steg.kurs.kursperioder.tekst.tittel')}>
                                                    <BodyLong>{text('steg.kurs.kursperioder.tekst.2')}</BodyLong>
                                                </ReadMore>
                                            }>
                                            <VStack gap="space-24">
                                                {periodFields.map((field, index) => {
                                                    const current = coursePeriods[index];
                                                    const disabledRanges = coursePeriods
                                                        .filter((_, itemIndex) => itemIndex !== index)
                                                        .filter((period) => period.fraOgMed && period.tilOgMed)
                                                        .map((period) => ({
                                                            from: isoDate(period.fraOgMed as string),
                                                            to: isoDate(period.tilOgMed as string),
                                                        }));
                                                    return (
                                                        <FormLayout.Panel key={field.id}>
                                                            <VStack gap="space-8">
                                                                <DateRangePicker
                                                                    name={`kursperioder.${index}`}
                                                                    legend={text(
                                                                        'steg.kurs.kursperioder.periode.tittel',
                                                                        {
                                                                            periodeNr: index + 1,
                                                                        },
                                                                    )}
                                                                    fromInputProps={{
                                                                        name: `kursperioder.${index}.fraOgMed` as Path<KursFormValues>,
                                                                        label: text('steg.kurs.kursperioder.fom.label'),
                                                                        minDate: dateLimits.minDate,
                                                                        maxDate: dateLimits.maxDate,
                                                                        disableWeekends: true,
                                                                        disabledDateRanges: disabledRanges,
                                                                        validate: (value) => {
                                                                            const values = {
                                                                                periodeNr: index + 1,
                                                                                harFlerePerioder:
                                                                                    periodFields.length > 1,
                                                                                dato: dateFormatter.compact(
                                                                                    isoDate(
                                                                                        value < dateLimits.minDate
                                                                                            ? dateLimits.minDate
                                                                                            : dateLimits.maxDate,
                                                                                    ),
                                                                                ),
                                                                            };
                                                                            if (!value) {
                                                                                return text(
                                                                                    'steg.kurs.kursperioder.fom.dateHasNoValue',
                                                                                    values,
                                                                                );
                                                                            }
                                                                            if (!isoDateIsValid(value)) {
                                                                                return text(
                                                                                    'steg.kurs.kursperioder.fom.dateHasInvalidFormat',
                                                                                    values,
                                                                                );
                                                                            }
                                                                            if (value < dateLimits.minDate) {
                                                                                return text(
                                                                                    'steg.kurs.kursperioder.fom.dateIsBeforeMin',
                                                                                    values,
                                                                                );
                                                                            }
                                                                            if (value > dateLimits.maxDate) {
                                                                                return text(
                                                                                    'steg.kurs.kursperioder.fom.dateIsAfterMax',
                                                                                    values,
                                                                                );
                                                                            }
                                                                            if (
                                                                                current?.tilOgMed &&
                                                                                value > current.tilOgMed
                                                                            ) {
                                                                                return text(
                                                                                    'steg.kurs.kursperioder.fom.fromDateIsAfterToDate',
                                                                                    values,
                                                                                );
                                                                            }
                                                                            return undefined;
                                                                        },
                                                                    }}
                                                                    toInputProps={{
                                                                        name: `kursperioder.${index}.tilOgMed` as Path<KursFormValues>,
                                                                        label: text('steg.kurs.kursperioder.tom.label'),
                                                                        minDate: dateLimits.minDate,
                                                                        maxDate: dateLimits.maxDate,
                                                                        disableWeekends: true,
                                                                        disabledDateRanges: disabledRanges,
                                                                        validate: (value) => {
                                                                            if (!value) {
                                                                                return text(
                                                                                    'steg.kurs.kursperioder.tom.dateHasNoValue',
                                                                                    {
                                                                                        periodeNr: index + 1,
                                                                                        harFlerePerioder:
                                                                                            periodFields.length > 1,
                                                                                    },
                                                                                );
                                                                            }
                                                                            const values = {
                                                                                periodeNr: index + 1,
                                                                                harFlerePerioder:
                                                                                    periodFields.length > 1,
                                                                                dato: dateFormatter.compact(
                                                                                    isoDate(
                                                                                        value < dateLimits.minDate
                                                                                            ? dateLimits.minDate
                                                                                            : dateLimits.maxDate,
                                                                                    ),
                                                                                ),
                                                                            };
                                                                            if (
                                                                                !isoDateIsValid(value) ||
                                                                                (current?.fraOgMed &&
                                                                                    value < current.fraOgMed)
                                                                            ) {
                                                                                if (!isoDateIsValid(value)) {
                                                                                    return text(
                                                                                        'steg.kurs.kursperioder.tom.dateHasInvalidFormat',
                                                                                        values,
                                                                                    );
                                                                                }
                                                                                return text(
                                                                                    'steg.kurs.kursperioder.tom.toDateIsBeforeFromDate',
                                                                                    values,
                                                                                );
                                                                            }
                                                                            if (value < dateLimits.minDate) {
                                                                                return text(
                                                                                    'steg.kurs.kursperioder.tom.dateIsBeforeMin',
                                                                                    values,
                                                                                );
                                                                            }
                                                                            if (value > dateLimits.maxDate) {
                                                                                return text(
                                                                                    'steg.kurs.kursperioder.tom.dateIsAfterMax',
                                                                                    values,
                                                                                );
                                                                            }
                                                                            return undefined;
                                                                        },
                                                                    }}
                                                                    validate={({ fromDate, toDate }) =>
                                                                        fromDate &&
                                                                        toDate &&
                                                                        isWeekendOnlyPeriod({
                                                                            fraOgMed: fromDate,
                                                                            tilOgMed: toDate,
                                                                        })
                                                                            ? text(
                                                                                  periodFields.length > 1
                                                                                      ? 'steg.kurs.kursperioder.validation.startOgSluttErSammeHelg.flerePerioder'
                                                                                      : 'steg.kurs.kursperioder.validation.startOgSluttErSammeHelg.enPeriode',
                                                                                  { periodeNr: index + 1 },
                                                                              )
                                                                            : undefined
                                                                    }
                                                                />
                                                                {periodFields.length > 1 && (
                                                                    <Button
                                                                        type="button"
                                                                        variant="tertiary"
                                                                        size="small"
                                                                        icon={<TrashIcon aria-hidden />}
                                                                        onClick={() => {
                                                                            removePeriod(index);
                                                                            focusInput(
                                                                                `kursperioder.${
                                                                                    index === periodFields.length - 1
                                                                                        ? Math.max(0, index - 1)
                                                                                        : index
                                                                                }.fraOgMed`,
                                                                            );
                                                                        }}>
                                                                        {text('kursperiode.fjern.label', {
                                                                            periodeNr: index + 1,
                                                                            harFlerePerioder: true,
                                                                        })}
                                                                    </Button>
                                                                )}
                                                            </VStack>
                                                        </FormLayout.Panel>
                                                    );
                                                })}
                                                <Button
                                                    type="button"
                                                    variant="secondary"
                                                    size="small"
                                                    icon={<PlusIcon aria-hidden />}
                                                    onClick={() => {
                                                        appendPeriod({});
                                                        focusInput(`kursperioder.${periodFields.length}.fraOgMed`);
                                                    }}>
                                                    {text('steg.kurs.kursperioder.leggTil.label')}
                                                </Button>
                                            </VStack>
                                        </SifInputGroup>
                                    )}
                                />
                                {coursePeriodValues.some(isWeekendOnlyPeriod) && (
                                    <SifInfoCard variant="warning">
                                        {text('steg.kurs.kursperioder.validation.startOgSluttErSammeHelg.info')}
                                    </SifInfoCard>
                                )}
                                <YesOrNoQuestion
                                    name="reiserUtenforKursdager"
                                    legend={text('steg.kurs.reiserUtenforKursdager.label', {
                                        antallPerioder: coursePeriodValues.length,
                                    })}
                                    description={<TravelInfo />}
                                    validate={(value) =>
                                        value === YesOrNo.YES || value === YesOrNo.NO
                                            ? undefined
                                            : text('steg.kurs.validation.reiserUtenforKursdager.yesOrNoIsUnanswered')
                                    }
                                />
                                {travelAnswer === YesOrNo.YES && (
                                    <FormLayout.Panel bleedTop>
                                        {periodEnvelope ? (
                                            <FormLayout.Questions>
                                                <Controller
                                                    name="reisedager"
                                                    control={methods.control}
                                                    rules={{
                                                        validate: (value) => {
                                                            const error = validateEnkeltdatoer(
                                                                value ?? [],
                                                                coursePeriodValues,
                                                            );
                                                            if (!error) {
                                                                return true;
                                                            }
                                                            const courseRanges = coursePeriodValues.map(
                                                                ({ fraOgMed, tilOgMed }) => ({
                                                                    from: fraOgMed,
                                                                    to: tilOgMed,
                                                                }),
                                                            );
                                                            const outsideDates = (value ?? [])
                                                                .map(({ dato }) => dato)
                                                                .filter((dato) => !isDateInRanges(dato, courseRanges));
                                                            return text(
                                                                `steg.kurs.validation.reisedager.${error}` as KursMessageKey,
                                                                {
                                                                    antallDager: outsideDates.length,
                                                                    dager: outsideDates
                                                                        .map((date) =>
                                                                            dateFormatter.dayCompactDate(isoDate(date)),
                                                                        )
                                                                        .join(', '),
                                                                },
                                                            );
                                                        },
                                                    }}
                                                    render={({ field }) => (
                                                        <TravelDays
                                                            periods={coursePeriodValues}
                                                            items={field.value ?? selectedTravelDays}
                                                            onChange={field.onChange}
                                                        />
                                                    )}
                                                />
                                                <Textarea
                                                    name="reisedagerBeskrivelse"
                                                    label={text(
                                                        'steg.kurs.reisedagerFormPart.reisedagerBeskrivelse.label',
                                                    )}
                                                    description={text(
                                                        'steg.kurs.reisedagerFormPart.reisedagerBeskrivelse.description',
                                                    )}
                                                    maxLength={250}
                                                    validate={(value) => {
                                                        const error = getStringValidator({
                                                            required: true,
                                                            minLength: 5,
                                                            maxLength: 250,
                                                            disallowInvalidBackendCharacters: true,
                                                        })(value);
                                                        return error
                                                            ? text(
                                                                  `steg.kurs.validation.reisedagerBeskrivelse.${error}` as KursMessageKey,
                                                                  { antall: 250 },
                                                              )
                                                            : undefined;
                                                    }}
                                                />
                                            </FormLayout.Questions>
                                        ) : (
                                            <SifInfoCard>{text('steg.kurs.reisedager.førPeriodeLagtTil')}</SifInfoCard>
                                        )}
                                    </FormLayout.Panel>
                                )}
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
                                                    if (!value?.length) {
                                                        return text('steg.kurs.validation.ferieuttak.listIsEmpty');
                                                    }
                                                    const error = validateDateRangesWithinKursperioder(
                                                        value,
                                                        coursePeriodValues,
                                                    );
                                                    if (error && error !== 'outsideKursperioder') {
                                                        return true;
                                                    }
                                                    return error
                                                        ? text(
                                                              `steg.kurs.validation.ferieuttak.${error}` as KursMessageKey,
                                                              {
                                                                  dager: value
                                                                      .flatMap(({ fraOgMed, tilOgMed }) =>
                                                                          getDatesInRange(fraOgMed, tilOgMed),
                                                                      )
                                                                      .filter(
                                                                          (date) =>
                                                                              !isDateInRanges(
                                                                                  date,
                                                                                  coursePeriodValues.map(
                                                                                      ({ fraOgMed, tilOgMed }) => ({
                                                                                          from: fraOgMed,
                                                                                          to: tilOgMed,
                                                                                      }),
                                                                                  ),
                                                                              ),
                                                                      )
                                                                      .map((date) =>
                                                                          dateFormatter.dayCompactDate(isoDate(date)),
                                                                      )
                                                                      .join(', '),
                                                              },
                                                          )
                                                        : true;
                                                },
                                            }}
                                            render={({ field }) => (
                                                <RangeList
                                                    kind="ferie"
                                                    title={text('steg.kurs.ferie.listTitle')}
                                                    addLabel={text('steg.kurs.ferie.addLabel')}
                                                    periods={coursePeriodValues}
                                                    fallbackMinDate={dateLimits.minDate}
                                                    fallbackMaxDate={dateLimits.maxDate}
                                                    items={field.value ?? selectedVacation}
                                                    onChange={(items) => field.onChange(items as Ferieuttak[])}
                                                />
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
                                            : text(
                                                  'steg.kurs.validation.skalOppholdeSegIUtlandetIPerioden.yesOrNoIsUnanswered',
                                              )
                                    }
                                />
                                {foreignAnswer === YesOrNo.YES && (
                                    <FormLayout.Panel bleedTop>
                                        <Controller
                                            name="utenlandsoppholdIPerioden"
                                            control={methods.control}
                                            rules={{
                                                validate: (value) => {
                                                    if (!value?.length) {
                                                        return text(
                                                            'steg.kurs.validation.utenlandsoppholdIPerioden.listIsEmpty',
                                                        );
                                                    }
                                                    if (
                                                        validateDateRangesWithinKursperioder(value, coursePeriodValues)
                                                    ) {
                                                        return text(
                                                            'steg.kurs.validation.utenlandsoppholdIPerioden.outsideKursperioder',
                                                        );
                                                    }
                                                    if (
                                                        hasOverlap(
                                                            value.map((item) => ({
                                                                from: item.fraOgMed,
                                                                to: item.tilOgMed,
                                                            })),
                                                        )
                                                    ) {
                                                        return text(
                                                            'steg.kurs.validation.utenlandsoppholdIPerioden.overlap',
                                                        );
                                                    }
                                                    return true;
                                                },
                                            }}
                                            render={({ field }) => (
                                                <RangeList
                                                    kind="utenland"
                                                    title={text('steg.kurs.utenlandsopphold.listTitle')}
                                                    addLabel={text('steg.kurs.utenlandsopphold.addLabel')}
                                                    periods={coursePeriodValues}
                                                    fallbackMinDate={dateLimits.minDate}
                                                    fallbackMaxDate={dateLimits.maxDate}
                                                    items={(field.value ?? selectedForeignStays).map((item, index) => ({
                                                        ...item,
                                                        id: String(index),
                                                    }))}
                                                    onChange={(items) =>
                                                        field.onChange(
                                                            items.map((item): Utenlandsopphold => ({
                                                                fraOgMed: item.fraOgMed,
                                                                tilOgMed: item.tilOgMed,
                                                                landkode: 'landkode' in item ? item.landkode : '',
                                                                landnavn: 'landnavn' in item ? item.landnavn : '',
                                                            })),
                                                        )
                                                    }
                                                />
                                            )}
                                        />
                                    </FormLayout.Panel>
                                )}
                            </>
                        )}
                        {mode === 'ENKELTDAG' && (
                            <Controller
                                name="kursdager"
                                control={methods.control}
                                rules={{
                                    validate: (value) => {
                                        const error = validateKursdager(value ?? []);
                                        if (error === 'invalidDate') {
                                            return true;
                                        }
                                        return error
                                            ? text(`steg.kurs.validation.kursdager.${error}` as KursMessageKey)
                                            : true;
                                    },
                                }}
                                render={() => (
                                    <SifInputGroup
                                        name="kursdager"
                                        legend={text('steg.kurs.enkeltdager.tittel')}
                                        description={
                                            <ReadMore header={text('steg.kurs.kursperioder.tekst.tittel')}>
                                                <BodyLong>{text('steg.kurs.kursperioder.tekst.2')}</BodyLong>
                                            </ReadMore>
                                        }>
                                        <VStack gap="space-24">
                                            {dayFields.map((field, index) => (
                                                <FormLayout.Panel key={field.id}>
                                                    <VStack gap="space-8">
                                                        <Datepicker
                                                            name={`kursdager.${index}.dato` as Path<KursFormValues>}
                                                            label={text('steg.kurs.kursdager.dato.label')}
                                                            minDate={dateLimits.minDate}
                                                            maxDate={dateLimits.maxDate}
                                                            disableWeekends
                                                            disabledDateRanges={courseDays
                                                                .filter((_, dayIndex) => dayIndex !== index)
                                                                .filter((day) => day.dato)
                                                                .map((day) => ({
                                                                    from: isoDate(day.dato as string),
                                                                    to: isoDate(day.dato as string),
                                                                }))}
                                                            validate={(value) => {
                                                                if (!value || !isoDateIsValid(value)) {
                                                                    return text(
                                                                        value
                                                                            ? 'steg.kurs.kursdager.dateHasInvalidFormat'
                                                                            : 'steg.kurs.kursdager.dateHasNoValue',
                                                                        {
                                                                            dagNr: index + 1,
                                                                            harFlereDager: dayFields.length > 1,
                                                                        },
                                                                    );
                                                                }
                                                                if (isWeekend(value)) {
                                                                    return text('steg.kurs.kursdager.erHelgedag', {
                                                                        dagNr: index + 1,
                                                                        harFlereDager: dayFields.length > 1,
                                                                    });
                                                                }
                                                                if (
                                                                    courseDays.some(
                                                                        (day, dayIndex) =>
                                                                            dayIndex !== index && day.dato === value,
                                                                    )
                                                                ) {
                                                                    return text('steg.kurs.kursdager.likeKursdager', {
                                                                        dagNr: index + 1,
                                                                        harFlereDager: dayFields.length > 1,
                                                                    });
                                                                }
                                                                return undefined;
                                                            }}
                                                        />
                                                        {dayFields.length > 1 && (
                                                            <Button
                                                                type="button"
                                                                variant="tertiary"
                                                                size="small"
                                                                icon={<TrashIcon aria-hidden />}
                                                                onClick={() => {
                                                                    removeDay(index);
                                                                    focusInput(
                                                                        `kursdager.${
                                                                            index === dayFields.length - 1
                                                                                ? Math.max(0, index - 1)
                                                                                : index
                                                                        }.dato`,
                                                                    );
                                                                }}>
                                                                {text('kursdag.fjern.label', {
                                                                    dagNr: index + 1,
                                                                    harFlereDager: true,
                                                                })}
                                                            </Button>
                                                        )}
                                                    </VStack>
                                                </FormLayout.Panel>
                                            ))}
                                            <Button
                                                type="button"
                                                variant="secondary"
                                                size="small"
                                                icon={<PlusIcon aria-hidden />}
                                                onClick={() => {
                                                    appendDay({});
                                                    focusInput(`kursdager.${dayFields.length}.dato`);
                                                }}>
                                                {text('steg.kurs.enkeltdager.leggTil.label')}
                                            </Button>
                                        </VStack>
                                    </SifInputGroup>
                                )}
                            />
                        )}
                    </FormLayout.Questions>
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
