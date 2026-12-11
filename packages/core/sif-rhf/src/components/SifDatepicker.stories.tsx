import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifDatepicker } from './SifDatepicker';

const meta = {
    title: 'Components/SifDatepicker',
    component: SifDatepicker,
} satisfies Meta<typeof SifDatepicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'date',
        label: 'Velg dato',
    },
};
