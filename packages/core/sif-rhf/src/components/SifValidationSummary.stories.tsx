import { Button } from '@navikt/ds-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useFormContext } from 'react-hook-form';

import { SifTextField } from './SifTextField';
import { SifValidationSummary } from './SifValidationSummary';

function SifValidationSummaryStory() {
    const methods = useFormContext();

    return (
        <form onSubmit={methods.handleSubmit(() => undefined)} noValidate>
            <SifTextField name="name" label="Navn" validate={(value) => (value ? undefined : 'Du må fylle ut navn')} />
            <SifValidationSummary />
            <Button type="submit">Send</Button>
        </form>
    );
}

const meta = {
    title: 'Components/SifValidationSummary',
    component: SifValidationSummaryStory,
} satisfies Meta<typeof SifValidationSummaryStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
