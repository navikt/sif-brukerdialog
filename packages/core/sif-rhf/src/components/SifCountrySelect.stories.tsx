import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifCountrySelect } from './SifCountrySelect';

const meta = {
    title: 'Components/SifCountrySelect',
    component: SifCountrySelect,
} satisfies Meta<typeof SifCountrySelect>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'country',
        label: 'Velg land',
    },
};
