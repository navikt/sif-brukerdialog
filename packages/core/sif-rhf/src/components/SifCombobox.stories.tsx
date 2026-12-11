import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifCombobox } from './SifCombobox';

const meta = {
    title: 'Components/SifCombobox',
    component: SifCombobox,
} satisfies Meta<typeof SifCombobox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'city',
        label: 'Velg by',
        options: ['Oslo', 'Bergen', 'Trondheim'],
    },
};
