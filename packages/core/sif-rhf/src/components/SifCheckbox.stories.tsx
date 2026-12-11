import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifCheckbox } from './SifCheckbox';

const meta = {
    title: 'Components/SifCheckbox',
    component: SifCheckbox,
} satisfies Meta<typeof SifCheckbox>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'confirmed',
        children: 'Jeg bekrefter',
    },
};
