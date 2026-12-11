import type { Meta, StoryObj } from '@storybook/react-vite';

import { StorybookDecorator } from '../../storybook/StorybookDecorator';
import { MellomlagringErrorPage } from './MellomlagringErrorPage';

const meta: Meta<typeof MellomlagringErrorPage> = {
    title: 'Pages/MellomlagringErrorPage',
    component: MellomlagringErrorPage,
    decorators: [StorybookDecorator],
};

export default meta;

type Story = StoryObj<typeof MellomlagringErrorPage>;

export const Default: Story = {
    name: 'MellomlagringErrorPage',
    args: {
        applicationTitle: 'Tittel på søknad',
        onStartPåNytt: () => new Promise((resolve) => setTimeout(resolve, 1000)),
    },
};
