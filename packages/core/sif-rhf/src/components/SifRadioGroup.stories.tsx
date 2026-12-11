import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifRadioGroup } from './SifRadioGroup';

const meta = {
    title: 'Components/SifRadioGroup',
    component: SifRadioGroup,
} satisfies Meta<typeof SifRadioGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'answer',
        legend: 'Velg et svar',
        radios: [
            { value: 'yes', label: 'Ja' },
            { value: 'no', label: 'Nei' },
        ],
    },
};
