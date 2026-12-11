import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifInputGroup } from './SifInputGroup';
import { SifTextField } from './SifTextField';

const meta = {
    title: 'Components/SifInputGroup',
    component: SifInputGroup,
} satisfies Meta<typeof SifInputGroup>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'contact',
        legend: 'Kontaktinformasjon',
        children: <SifTextField name="email" label="E-post" />,
    },
};
