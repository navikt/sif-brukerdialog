import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifFileUpload } from './SifFileUpload';

const meta = {
    title: 'Components/SifFileUpload',
    component: SifFileUpload,
} satisfies Meta<typeof SifFileUpload>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'attachments',
        label: 'Last opp vedlegg',
        acceptedFiles: [],
        onSelect: () => undefined,
    },
};
