import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifTimeInput } from './SifTimeInput';

const meta = {
    title: 'Components/SifTimeInput',
    component: SifTimeInput,
} satisfies Meta<typeof SifTimeInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'time',
        label: 'Tid',
    },
};
