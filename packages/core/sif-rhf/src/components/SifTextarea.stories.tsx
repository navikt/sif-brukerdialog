import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifTextarea } from './SifTextarea';

const meta = {
    title: 'Components/SifTextarea',
    component: SifTextarea,
} satisfies Meta<typeof SifTextarea>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'description',
        label: 'Beskrivelse',
    },
};
