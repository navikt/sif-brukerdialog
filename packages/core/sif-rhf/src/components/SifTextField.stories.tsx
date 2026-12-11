import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifTextField } from './SifTextField';

const meta = {
    title: 'Components/SifTextField',
    component: SifTextField,
} satisfies Meta<typeof SifTextField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'name',
        label: 'Navn',
    },
};
