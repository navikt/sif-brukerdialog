import { render, screen } from '@testing-library/react';
import { FormProvider, useForm } from 'react-hook-form';
import { IntlProvider } from 'react-intl';
import { describe, expect, it } from 'vitest';

import { SifNumberInput } from '../SifNumberInput';
import { SifTextField, TextFieldWidths } from '../SifTextField';

interface FormValues {
    navn: string;
}

const TestForm = ({ width, className }: { width?: TextFieldWidths; className?: string }) => {
    const methods = useForm<FormValues>({ defaultValues: { navn: '' } });

    return (
        <FormProvider {...methods}>
            <SifTextField<FormValues> name="navn" label="Navn" width={width} className={className} />
        </FormProvider>
    );
};

const TestNumberInput = () => {
    const methods = useForm<FormValues>({ defaultValues: { navn: '' } });

    return (
        <IntlProvider locale="nb">
            <FormProvider {...methods}>
                <SifNumberInput<FormValues> name="navn" label="Antall" />
            </FormProvider>
        </IntlProvider>
    );
};

describe('SifTextField', () => {
    it('setter breddeklasse og beholder egendefinert klasse', () => {
        render(<TestForm width="m" className="min-klasse" />);

        const textField = screen.getByRole('textbox').closest('.aksel-form-field');

        expect(textField?.classList.contains('sif-text-field--m')).toBe(true);
        expect(textField?.classList.contains('min-klasse')).toBe(true);
    });

    it('støtter full bredde', () => {
        render(<TestForm width="100%" />);

        const textField = screen.getByRole('textbox').closest('.aksel-form-field');

        expect(textField?.classList.contains('sif-text-field--full')).toBe(true);
    });

    it('bruker liten bredde som standard for tallfelt', () => {
        render(<TestNumberInput />);

        const textField = screen.getByRole('textbox').closest('.aksel-form-field');

        expect(textField?.classList.contains('sif-text-field--s')).toBe(true);
    });
});
