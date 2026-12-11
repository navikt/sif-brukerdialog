import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifNumberInput } from './SifNumberInput';

const meta = {
    title: 'Components/SifNumberInput',
    component: SifNumberInput,
} satisfies Meta<typeof SifNumberInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'amount',
        label: 'Beløp',
    },
};
