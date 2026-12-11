import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifCheckboxGroup } from './SifCheckboxGroup';

const meta = {
    title: 'Components/SifCheckboxGroup',
    component: SifCheckboxGroup,
} satisfies Meta<typeof SifCheckboxGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'topics',
        legend: 'Velg emner',
        checkboxes: [
            { value: 'topic-1', label: 'Emne 1' },
            { value: 'topic-2', label: 'Emne 2' },
        ],
    },
};
