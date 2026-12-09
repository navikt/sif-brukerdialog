import { Box, HGrid } from '@navikt/ds-react';
import { InputTime, SifTimeInput } from '@sif/rhf';
import { Weekday } from '@sif/utils';
import { FieldValues, Path } from 'react-hook-form';

import { useSifSoknadFormsIntl } from '../../i18n';

export interface TidFasteUkedagerInputProps<T extends FieldValues> {
    name: Path<T>;
    disabledDays?: Weekday[];
    hideDisabledDays?: boolean;
    validateDag?: (dagNavn: string, value: Partial<InputTime>) => string | undefined;
    'data-testid'?: string;
}

const weekdays = [
    {
        value: Weekday.monday,
        label: '@sifSoknadForms.tidFasteUkedagerInput.mandager',
        validationName: '@sifSoknadForms.tidFasteUkedagerInput.mandag',
    },
    {
        value: Weekday.tuesday,
        label: '@sifSoknadForms.tidFasteUkedagerInput.tirsdager',
        validationName: '@sifSoknadForms.tidFasteUkedagerInput.tirsdag',
    },
    {
        value: Weekday.wednesday,
        label: '@sifSoknadForms.tidFasteUkedagerInput.onsdager',
        validationName: '@sifSoknadForms.tidFasteUkedagerInput.onsdag',
    },
    {
        value: Weekday.thursday,
        label: '@sifSoknadForms.tidFasteUkedagerInput.torsdager',
        validationName: '@sifSoknadForms.tidFasteUkedagerInput.torsdag',
    },
    {
        value: Weekday.friday,
        label: '@sifSoknadForms.tidFasteUkedagerInput.fredager',
        validationName: '@sifSoknadForms.tidFasteUkedagerInput.fredag',
    },
] as const;

export const TidFasteUkedagerInput = <T extends FieldValues>({
    name,
    disabledDays,
    hideDisabledDays,
    validateDag,
    'data-testid': testId,
}: TidFasteUkedagerInputProps<T>) => {
    const { text } = useSifSoknadFormsIntl();

    return (
        <HGrid gap="space-8 space-4" align="start" columns="repeat(auto-fit, minmax(7rem, 1fr))">
            {weekdays.map(({ value, label, validationName }) => {
                const disabled = disabledDays?.includes(value) === true;
                if (disabled && hideDisabledDays) {
                    return null;
                }

                return (
                    <Box key={value} data-testid={testId ? `${testId}__${value}` : undefined}>
                        <SifTimeInput<T>
                            label={text(label)}
                            name={`${name}.${value}` as Path<T>}
                            disabled={disabled}
                            timeInputLayout={{
                                direction: 'vertical',
                                compact: true,
                                justifyContent: 'left',
                            }}
                            timeInputLabels={{
                                minutes: text('@sifSoknadForms.tidFasteUkedagerInput.minutter'),
                                hours: text('@sifSoknadForms.tidFasteUkedagerInput.timer'),
                            }}
                            validate={validateDag ? (time) => validateDag(text(validationName), time) : undefined}
                        />
                    </Box>
                );
            })}
        </HGrid>
    );
};
