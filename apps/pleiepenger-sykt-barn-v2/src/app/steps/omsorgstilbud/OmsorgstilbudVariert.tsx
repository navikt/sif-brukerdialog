import { AppText, useAppIntl } from '@app/i18n';
import { ExpansionCard } from '@navikt/ds-react';
import { SifInputGroup, useSifValidate } from '@sif/rhf';
import { OmsorgstilbudEnkeltdagDialog } from '@sif/soknad-forms';
import { FormLayout, TidsbrukKalender } from '@sif/soknad-ui/components';
import {
    dateFormatter,
    DateRange,
    getDatesInMonthOutsideDateRange,
    getDatesWithDurationLongerThanZero,
    getDurationsInDateRange,
    getMonthsInDateRange,
    getNumberOfDaysInDateRange,
    ISODate,
} from '@sif/utils';
import { useState } from 'react';
import { useController } from 'react-hook-form';

import { validateOmsorgstilbudEnkeltdager } from './omsorgstilbudStegUtils';
import { OmsorgstilbudFormValues } from './types';

interface Props {
    periode: DateRange;
    kunFremtid: boolean;
}

export const OmsorgstilbudVariert = ({ periode, kunFremtid }: Props) => {
    const { text, locale } = useAppIntl();
    const { validateField } = useSifValidate('omsorgstilbudForm');
    const [editDate, setEditDate] = useState<{ dato: ISODate; måned: DateRange }>();
    const { field } = useController<OmsorgstilbudFormValues, 'enkeltdager'>({
        name: 'enkeltdager',
        rules: {
            validate: validateField('enkeltdager', (value) => validateOmsorgstilbudEnkeltdager(value ?? {}, periode)),
        },
    });
    const dager = field.value ?? {};
    const måneder = getMonthsInDateRange(periode);

    return (
        <SifInputGroup<OmsorgstilbudFormValues>
            name="enkeltdager"
            id="enkeltdager"
            legend={text(
                kunFremtid ? 'steg.omsorgstilbud.hvormyetittel.kunFremtid' : 'steg.omsorgstilbud.hvormyetittel',
            )}>
            <FormLayout.Questions>
                {måneder.map((måned) => {
                    const antallDager = getDatesWithDurationLongerThanZero(
                        getDurationsInDateRange(dager, måned),
                    ).length;
                    const label = text('omsorgstilbudMåned.ukeOgÅr', {
                        ukeOgÅr: dateFormatter.monthFullYear(måned.from, locale),
                    });
                    return (
                        <ExpansionCard
                            key={måned.from}
                            defaultOpen={måneder.length === 1 || getNumberOfDaysInDateRange(periode) < 7}
                            aria-label={label}>
                            <ExpansionCard.Header>
                                <ExpansionCard.Title as="h2" size="small">
                                    {label}
                                </ExpansionCard.Title>
                                <ExpansionCard.Description>
                                    {antallDager === 0 ? (
                                        <AppText id="omsorgstilbudMåned.dagerRegistrert.ingenDager" />
                                    ) : (
                                        <AppText
                                            id="omsorgstilbudMåned.dagerRegistrert.dager"
                                            values={{ dager: antallDager }}
                                        />
                                    )}
                                </ExpansionCard.Description>
                            </ExpansionCard.Header>
                            <ExpansionCard.Content>
                                <TidsbrukKalender
                                    måned={måned}
                                    dagerMedTid={dager}
                                    utilgjengeligeDatoer={getDatesInMonthOutsideDateRange(måned.from, periode)}
                                    skjulTommeDagerIListe
                                    onDateClick={(dato) => setEditDate({ dato, måned })}
                                />
                            </ExpansionCard.Content>
                        </ExpansionCard>
                    );
                })}
            </FormLayout.Questions>
            {editDate && (
                <OmsorgstilbudEnkeltdagDialog
                    open
                    formProps={{
                        dato: editDate.dato,
                        tid: dager[editDate.dato],
                        søknadsperiode: periode,
                        månedISøknadsperiode: editDate.måned,
                        onCancel: () => setEditDate(undefined),
                        onSubmit: ({ dagerMedTid }) => {
                            setEditDate(undefined);
                            field.onChange({ ...dager, ...dagerMedTid });
                        },
                    }}
                />
            )}
        </SifInputGroup>
    );
};
