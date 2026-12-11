import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifRadioCardGroup } from './SifRadioCardGroup';

const meta = {
    title: 'Components/SifRadioCardGroup',
    component: SifRadioCardGroup,
} satisfies Meta<typeof SifRadioCardGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'answer-card',
        legend: 'Velg et svar',
        horizontal: true,
        radios: [
            { value: 'yes', label: 'Ja' },
            { value: 'no', label: 'Nei' },
        ],
    },
};
