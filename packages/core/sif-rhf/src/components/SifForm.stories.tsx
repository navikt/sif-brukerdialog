import { Button } from '@navikt/ds-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useFormContext } from 'react-hook-form';

import { SifForm } from './SifForm';
import { SifTextField } from './SifTextField';

function SifFormStory() {
    const methods = useFormContext();

    return (
        <SifForm methods={methods} onSubmit={() => undefined} buttons={<Button type="submit">Send</Button>}>
            <SifTextField name="name" label="Navn" />
        </SifForm>
    );
}

const meta = {
    title: 'Components/SifForm',
    component: SifFormStory,
} satisfies Meta<typeof SifFormStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
