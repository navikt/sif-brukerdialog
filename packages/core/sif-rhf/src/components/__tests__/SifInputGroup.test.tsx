import { render, screen } from '@testing-library/react';
import { createPortal } from 'react-dom';
import { FormProvider, useForm } from 'react-hook-form';
import { describe, expect, it } from 'vitest';

import { SifInputGroup } from '../SifInputGroup';
import { SifTextField } from '../SifTextField';

const listefeil = { opphold: { type: 'validate', message: 'Legg til et opphold' } };
const feltfeil = { beskrivelse: { type: 'validate', message: 'Fyll ut beskrivelsen' } };

const DialogForm = ({ harFeltfeil }: { harFeltfeil: boolean }) => {
    const methods = useForm({
        defaultValues: { beskrivelse: '' },
        errors: harFeltfeil ? feltfeil : undefined,
    });

    return createPortal(
        <FormProvider {...methods}>
            <SifTextField name="beskrivelse" label="Beskrivelse" />
        </FormProvider>,
        document.body,
    );
};

const TestForm = ({ harFeltfeil = false }: { harFeltfeil?: boolean }) => {
    const methods = useForm({ defaultValues: { opphold: [] }, errors: listefeil });

    return (
        <FormProvider {...methods}>
            <SifInputGroup name="opphold" legend="Opphold">
                <DialogForm harFeltfeil={harFeltfeil} />
            </SifInputGroup>
        </FormProvider>
    );
};

describe('SifInputGroup', () => {
    it('viser listefeilen uten å markere gyldige felt i en dialog som ugyldige', () => {
        render(<TestForm />);

        expect(screen.getByText('Legg til et opphold')).not.toBeNull();
        expect(screen.getByRole('textbox').getAttribute('aria-invalid')).not.toBe('true');
        expect(screen.getByRole('textbox').getAttribute('aria-describedby')).toBeNull();
    });

    it('beholder egne feltfeil i dialogen når listen har en feil', () => {
        render(<TestForm harFeltfeil />);

        expect(screen.getByText('Legg til et opphold')).not.toBeNull();
        expect(screen.getByText('Fyll ut beskrivelsen')).not.toBeNull();
        expect(screen.getByRole('textbox').getAttribute('aria-invalid')).toBe('true');
    });
});
