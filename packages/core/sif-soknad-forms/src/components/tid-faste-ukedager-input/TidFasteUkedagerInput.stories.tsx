import { Weekday } from '@sif/utils';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { StoryFrame } from '../../storybook/components/StoryFrame';
import { withRHFForm } from '../../storybook/decorators/withRHFForm';
import { TidFasteUkedagerInput } from './TidFasteUkedagerInput';

type FormValues = {
    fasteDager: Partial<Record<Weekday, { hours: string; minutes: string }>>;
};

const meta = {
    title: 'Components/TidFasteUkedagerInput',
    component: TidFasteUkedagerInput<FormValues>,
    decorators: [withRHFForm],
    args: {
        name: 'fasteDager',
    },
    parameters: {
        rhf: {
            defaultValues: {
                fasteDager: {
                    [Weekday.monday]: { hours: '4', minutes: '0' },
                    [Weekday.wednesday]: { hours: '2', minutes: '30' },
                },
            },
        },
    },
    render: (args) => (
        <StoryFrame maxWidth={720}>
            <TidFasteUkedagerInput<FormValues> {...args} />
        </StoryFrame>
    ),
} satisfies Meta<typeof TidFasteUkedagerInput<FormValues>>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const MedSkjulteDager: Story = {
    args: {
        disabledDays: [Weekday.tuesday, Weekday.thursday],
        hideDisabledDays: true,
    },
};
