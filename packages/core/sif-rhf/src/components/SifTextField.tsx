import './SifTextField.css';

import { TextField, TextFieldProps } from '@navikt/ds-react';
import { useState } from 'react';
import { Controller, FieldValues, Path, useFormContext } from 'react-hook-form';

export type TextFieldFormatter = {
    applyFormatting: (value: string) => string;
    clearFormatting: (value: string) => string;
};

export type TextFieldWidths = '100%' | 'xxl' | 'xl' | 'l' | 'm' | 's' | 'xs' | 'xxs';

type Props<T extends FieldValues> = Omit<TextFieldProps, 'name' | 'width'> & {
    name: Path<T>;
    validate?: (value: string) => string | undefined;
    formatter?: TextFieldFormatter;
    width?: TextFieldWidths;
};

export const getTextFieldWidthClassName = (
    width: TextFieldWidths | undefined,
    className: string | undefined,
): string | undefined => {
    const widthClassName = width ? `sif-text-field--${width === '100%' ? 'full' : width}` : undefined;
    return [widthClassName, className].filter(Boolean).join(' ') || undefined;
};

export function SifTextField<T extends FieldValues>({
    name,
    validate,
    formatter,
    width,
    className,
    ...rest
}: Props<T>) {
    const { control } = useFormContext<T>();
    const [hasFocus, setHasFocus] = useState(false);

    return (
        <Controller
            name={name}
            control={control}
            rules={{ validate: validate ? (v) => validate(v) ?? true : undefined }}
            render={({ field, fieldState }) => (
                <TextField
                    {...rest}
                    {...field}
                    id={name}
                    className={getTextFieldWidthClassName(width, className)}
                    value={formatter && !hasFocus ? formatter.applyFormatting(field.value || '') : (field.value ?? '')}
                    error={fieldState.error?.message}
                    onBlur={(e) => {
                        if (formatter) {
                            field.onChange(formatter.applyFormatting(field.value || ''));
                        }
                        setHasFocus(false);
                        field.onBlur();
                        rest.onBlur?.(e);
                    }}
                    onFocus={(e) => {
                        if (formatter) {
                            field.onChange(formatter.clearFormatting(field.value || ''));
                        }
                        setHasFocus(true);
                        rest.onFocus?.(e);
                    }}
                />
            )}
        />
    );
}
