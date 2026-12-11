import type { Meta, StoryObj } from '@storybook/react-vite';

import { SifSelect } from './SifSelect';

const meta = {
    title: 'Components/SifSelect',
    component: SifSelect,
} satisfies Meta<typeof SifSelect>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        name: 'category',
        label: 'Velg kategori',
        children: (
            <>
                <option value="">Velg</option>
                <option value="category-1">Kategori 1</option>
                <option value="category-2">Kategori 2</option>
            </>
        ),
    },
};
