import { BodyLong, Box, Detail, Radio, RadioGroup, VStack } from '@navikt/ds-react';
import { createSifFormComponents, InputTime, useSifValidate, YesOrNo } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui/components';
import {
    dateFormatter,
    DateRange,
    Duration,
    getNumberOfDaysInDateRange,
    ISODate,
    NumberDuration,
} from '@sif/utils';
import { getRequiredFieldValidator, getTimeValidator, getYesOrNoValidator } from '@sif/validation';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { ReactNode } from 'react';
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form';

import { useSifSoknadFormsIntl } from '../../i18n';
import { getDagerMedNyTid } from './tidEnkeltdagUtils';
import { GjentagelseEnkeltdag, GjentagelseType, TidEnkeltdagEndring } from './types';

dayjs.extend(isoWeek);

export interface TidEnkeltdagFormProps {
    dato: ISODate;
    tid?: Partial<Duration>;
    tidOpprinnelig?: Duration;
    maksTid?: NumberDuration;
    minTid?: NumberDuration;
    /** Hele søknadsperioden */
    søknadsperiode: DateRange;
    /** Månedsperiode - avgrenset til innenfor søknadsperioden */
    månedISøknadsperiode: DateRange;
    introRenderer?: (dato: ISODate) => ReactNode;
    erBarnetIOmsorgstilbudLabelRenderer: (dato: ISODate) => string;
    hvorMyeSpørsmålRenderer: (dato: ISODate) => string;
    onSubmit: (endring: TidEnkeltdagEndring) => void;
}

enum FormFields {
    erBarnetIOmsorgstilbud = 'erBarnetIOmsorgstilbud',
    tid = 'tid',
    skalGjentas = 'skalGjentas',
    gjentagelse = 'gjentagelse',
}

interface TidEnkeltdagFormValues {
    [FormFields.erBarnetIOmsorgstilbud]?: YesOrNo;
    [FormFields.tid]?: InputTime;
    [FormFields.skalGjentas]?: boolean;
    [FormFields.gjentagelse]?: GjentagelseType;
}

const { Checkbox, TimeInput, YesOrNoQuestion } = createSifFormComponents<TidEnkeltdagFormValues>();

const ingenTid: Duration = { hours: '0', minutes: '0' };

const getInitialValues = (tid?: Partial<Duration>, tidOpprinnelig?: Duration): TidEnkeltdagFormValues => {
    const initialTid: InputTime | undefined =
        tid && tid.hours !== '' && tid.minutes !== ''
            ? { hours: tid.hours ?? '', minutes: tid.minutes ?? '' }
            : tidOpprinnelig
              ? { hours: tidOpprinnelig.hours, minutes: tidOpprinnelig.minutes }
              : undefined;

    if (!initialTid) {
        return {};
    }
    if (initialTid.hours === '0' && initialTid.minutes === '0') {
        return { tid: initialTid, erBarnetIOmsorgstilbud: YesOrNo.NO };
    }
    if (initialTid.hours !== '' || initialTid.minutes !== '') {
        return { tid: initialTid, erBarnetIOmsorgstilbud: YesOrNo.YES };
    }
    return { tid: initialTid };
};

const getGjentagelse = ({ skalGjentas, gjentagelse }: TidEnkeltdagFormValues): GjentagelseEnkeltdag | undefined =>
    skalGjentas === true && gjentagelse ? { gjentagelsetype: gjentagelse } : undefined;

type GjentagelseValg = { type: 'separator'; label: string } | { type: 'valg'; label: string; value: GjentagelseType };

export const TidEnkeltdagForm = ({
    formId,
    dato,
    tid,
    tidOpprinnelig,
    månedISøknadsperiode,
    søknadsperiode,
    maksTid = { hours: 24, minutes: 0 },
    minTid = { hours: 0, minutes: 0 },
    erBarnetIOmsorgstilbudLabelRenderer,
    hvorMyeSpørsmålRenderer,
    introRenderer,
    onSubmit,
}: TidEnkeltdagFormProps & { formId: string }) => {
    const { text } = useSifSoknadFormsIntl();
    const { validateField } = useSifValidate('@sifSoknadForms.tidEnkeltdag');
    const methods = useForm<TidEnkeltdagFormValues>({ defaultValues: getInitialValues(tid, tidOpprinnelig) });
    const [erBarnetIOmsorgstilbud, skalGjentas] = useWatch({
        control: methods.control,
        name: [FormFields.erBarnetIOmsorgstilbud, FormFields.skalGjentas],
    });

    const handleValidSubmit = (values: TidEnkeltdagFormValues) => {
        const varighet = values.erBarnetIOmsorgstilbud === YesOrNo.YES ? values.tid : ingenTid;
        if (varighet) {
            onSubmit({
                dagerMedTid: getDagerMedNyTid(
                    søknadsperiode,
                    månedISøknadsperiode,
                    dato,
                    varighet,
                    getGjentagelse(values),
                ),
            });
        }
    };

    const dagerNavn = text('@sifSoknadForms.tidEnkeltdag.dagerNavn', { dag: dayjs(dato).format('dddd') });
    const ukeNavn = `${dayjs(dato).isoWeek()}`;
    const månedNavn = dayjs(dato).format('MMMM YYYY');
    const fra = dateFormatter.full(dato);

    const skalViseValgetGjelderFlereDager = getNumberOfDaysInDateRange(månedISøknadsperiode) > 2;
    const validateGjentagelse = validateField(FormFields.gjentagelse, getRequiredFieldValidator());

    const gjentagelseValg: GjentagelseValg[] = [
        { type: 'separator', label: text('@sifSoknadForms.tidEnkeltdag.gjentagelse.separator.alleUkedager') },
        {
            type: 'valg',
            label: text('@sifSoknadForms.tidEnkeltdag.gjentagelse.alleDagerIUke', { ukeNavn }),
            value: GjentagelseType.heleUken,
        },
        {
            type: 'valg',
            label: text('@sifSoknadForms.tidEnkeltdag.gjentagelse.alleDagerIMåned', { månedNavn }),
            value: GjentagelseType.heleMåneden,
        },
        {
            type: 'valg',
            label: text('@sifSoknadForms.tidEnkeltdag.gjentagelse.alleDagerUtSøknadsperioden', { fra }),
            value: GjentagelseType.alleDagerUtSøknadsperioden,
        },
        {
            type: 'separator',
            label: text('@sifSoknadForms.tidEnkeltdag.gjentagelse.separator.alleSammeDag', { dagnavn: dagerNavn }),
        },
        {
            type: 'valg',
            label: text('@sifSoknadForms.tidEnkeltdag.gjentagelse.sammeDagUtMånedFom', {
                dagerNavn,
                månedNavn,
                fra,
            }),
            value: GjentagelseType.sammeDagUtMånedFom,
        },
        {
            type: 'valg',
            label: text('@sifSoknadForms.tidEnkeltdag.gjentagelse.sammeDagUtSøknadsperiodenFom', { dagerNavn, fra }),
            value: GjentagelseType.sammeDagUtSøknadsperiodenFom,
        },
    ];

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
                <VStack gap="space-24">
                    {introRenderer && <BodyLong>{introRenderer(dato)}</BodyLong>}
                    <VStack gap="space-32">
                        <FormLayout.Panel>
                            <VStack gap="space-16">
                                <YesOrNoQuestion
                                    name={FormFields.erBarnetIOmsorgstilbud}
                                    legend={erBarnetIOmsorgstilbudLabelRenderer(dato)}
                                    validate={validateField(FormFields.erBarnetIOmsorgstilbud, getYesOrNoValidator())}
                                />
                                {erBarnetIOmsorgstilbud === YesOrNo.YES && (
                                    <TimeInput
                                        name={FormFields.tid}
                                        label={hvorMyeSpørsmålRenderer(dato)}
                                        validate={validateField(
                                            FormFields.tid,
                                            getTimeValidator({ required: true, max: maksTid, min: minTid }),
                                            {
                                                maksTimer: maksTid.hours,
                                                maksMinutter: maksTid.minutes,
                                                minTimer: minTid.hours,
                                                minMinutter: minTid.minutes,
                                            },
                                        )}
                                        timeInputLayout={{
                                            justifyContent: 'left',
                                            compact: false,
                                            direction: 'vertical',
                                        }}
                                    />
                                )}
                            </VStack>
                        </FormLayout.Panel>
                        {skalViseValgetGjelderFlereDager && erBarnetIOmsorgstilbud !== undefined && (
                            <FormLayout.QuestionBleedTop>
                                <Checkbox name={FormFields.skalGjentas}>
                                    {text('@sifSoknadForms.tidEnkeltdag.gjelderFlereDager.label')}
                                </Checkbox>
                            </FormLayout.QuestionBleedTop>
                        )}
                        {skalGjentas === true && (
                            <FormLayout.QuestionBleedTop>
                                <FormLayout.Panel>
                                    <Controller
                                        name={FormFields.gjentagelse}
                                        control={methods.control}
                                        rules={{ validate: (value) => validateGjentagelse(value) ?? true }}
                                        render={({ field, fieldState }) => (
                                            <RadioGroup
                                                legend={text('@sifSoknadForms.tidEnkeltdag.gjelderFlereDager.info')}
                                                name={field.name}
                                                id={field.name}
                                                value={field.value || ''}
                                                onChange={field.onChange}
                                                error={fieldState.error?.message}>
                                                {gjentagelseValg.map((valg) =>
                                                    valg.type === 'separator' ? (
                                                        <Box
                                                            key={valg.label}
                                                            marginBlock="space-24 space-4"
                                                            role="presentation">
                                                            <Detail weight="semibold" uppercase>
                                                                {valg.label}
                                                            </Detail>
                                                        </Box>
                                                    ) : (
                                                        <Radio key={valg.value} value={valg.value} onBlur={field.onBlur}>
                                                            {valg.label}
                                                        </Radio>
                                                    ),
                                                )}
                                            </RadioGroup>
                                        )}
                                    />
                                </FormLayout.Panel>
                            </FormLayout.QuestionBleedTop>
                        )}
                    </VStack>
                </VStack>
            </form>
        </FormProvider>
    );
};
