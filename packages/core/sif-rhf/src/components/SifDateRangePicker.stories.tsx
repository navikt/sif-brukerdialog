import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifDateRangePicker } from './SifDateRangePicker';

const meta = {
    title: 'Components/SifDateRangePicker',
    component: SifDateRangePicker,
} satisfies Meta<typeof SifDateRangePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'period',
        legend: 'Periode',
        fromInputProps: {
            name: 'from',
            label: 'Fra dato',
        },
        toInputProps: {
            name: 'to',
            label: 'Til dato',
        },
    },
};
