import { AppText, useAppIntl } from '@app/i18n';
import { Button, ExpansionCard, VStack } from '@navikt/ds-react';
import { SifInputGroup, useSifValidate } from '@sif/rhf';
import { OmsorgstilbudEnkeltdagDialog, OmsorgstilbudPeriodeDialog } from '@sif/soknad-forms';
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

import { MIN_ANTALL_DAGER_FOR_FAST_PLAN, validateOmsorgstilbudEnkeltdager } from './omsorgstilbudStegUtils';
import { OmsorgstilbudFormValues } from './types';

interface Props {
    periode: DateRange;
    kunFremtid: boolean;
}

export const OmsorgstilbudVariert = ({ periode, kunFremtid }: Props) => {
    const { text, locale } = useAppIntl();
    const { validateField } = useSifValidate('omsorgstilbudForm');
    const [editDate, setEditDate] = useState<{ dato: ISODate; måned: DateRange }>();
    const [visPeriodeDialog, setVisPeriodeDialog] = useState(false);
    const { field } = useController<OmsorgstilbudFormValues, 'enkeltdager'>({
        name: 'enkeltdager',
        rules: {
            validate: validateField('enkeltdager', (value) => validateOmsorgstilbudEnkeltdager(value ?? {}, periode)),
        },
    });
    const dager = field.value ?? {};
    const måneder = getMonthsInDateRange(periode);
    const kanLeggeTilPeriode = getNumberOfDaysInDateRange(periode) >= MIN_ANTALL_DAGER_FOR_FAST_PLAN;

    return (
        <SifInputGroup<OmsorgstilbudFormValues>
            name="enkeltdager"
            id="enkeltdager"
            legend={text(
                kunFremtid ? 'steg.omsorgstilbud.hvormyetittel.kunFremtid' : 'steg.omsorgstilbud.hvormyetittel',
            )}>
            <FormLayout.Questions>
                {kanLeggeTilPeriode && (
                    <div>
                        <Button type="button" size="small" onClick={() => setVisPeriodeDialog(true)}>
                            <AppText id="omsorgstilbudPeriode.leggTilTidIOmsorgstilbudLabel" />
                        </Button>
                    </div>
                )}
                <VStack gap="space-8">
                    {måneder.map((måned) => {
                        const datoerMedTid = getDatesWithDurationLongerThanZero(getDurationsInDateRange(dager, måned));
                        const dagerMedTid = Object.fromEntries(datoerMedTid.map((dato) => [dato, dager[dato]]));
                        const label = text('omsorgstilbudMåned.ukeOgÅr', {
                            ukeOgÅr: dateFormatter.monthFullYear(måned.from, locale),
                        });
                        return (
                            <ExpansionCard
                                size="small"
                                key={måned.from}
                                defaultOpen={måneder.length === 1 || !kanLeggeTilPeriode}
                                aria-label={label}>
                                <ExpansionCard.Header>
                                    <ExpansionCard.Title as="h3" size="small">
                                        {label}
                                    </ExpansionCard.Title>
                                    <ExpansionCard.Description>
                                        {datoerMedTid.length === 0 ? (
                                            <AppText id="omsorgstilbudMåned.dagerRegistrert.ingenDager" />
                                        ) : (
                                            <AppText
                                                id="omsorgstilbudMåned.dagerRegistrert.dager"
                                                values={{ dager: datoerMedTid.length }}
                                            />
                                        )}
                                    </ExpansionCard.Description>
                                </ExpansionCard.Header>
                                <ExpansionCard.Content>
                                    <TidsbrukKalender
                                        måned={måned}
                                        dagerMedTid={dagerMedTid}
                                        utilgjengeligeDatoer={getDatesInMonthOutsideDateRange(måned.from, periode)}
                                        skjulTommeDagerIListe
                                        onDateClick={(dato) => setEditDate({ dato, måned })}
                                    />
                                </ExpansionCard.Content>
                            </ExpansionCard>
                        );
                    })}
                </VStack>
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
            {visPeriodeDialog && (
                <OmsorgstilbudPeriodeDialog
                    periode={periode}
                    onCancel={() => setVisPeriodeDialog(false)}
                    onSubmit={(dagerMedTid) => {
                        setVisPeriodeDialog(false);
                        field.onChange({ ...dager, ...dagerMedTid });
                    }}
                />
            )}
        </SifInputGroup>
    );
};
