import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifYesOrNoQuestion } from './SifYesOrNoQuestion';

const meta = {
    title: 'Components/SifYesOrNoQuestion',
    component: SifYesOrNoQuestion,
} satisfies Meta<typeof SifYesOrNoQuestion>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'yes-or-no',
        legend: 'Er svaret ja eller nei?',
    },
};
