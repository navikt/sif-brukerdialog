import { mockRegistrerteBarn } from '@sif/api/mock-data';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { withIntl } from '../../../../storybook/decorators/withIntl';
import { withRouter } from '../../../../storybook/decorators/withRouter';
import { withSøknadAppContext } from '../../../../storybook/decorators/withSøknadAppContext';
import { BarnSteg } from './BarnSteg';

const meta: Meta = {
    title: 'Søknad/Steg/Barn',
    decorators: [withIntl, withRouter],
};

export default meta;

type Story = StoryObj;

export const MedBarn: Story = {
    render: () => <BarnSteg />,
    decorators: [(Story) => withSøknadAppContext(Story)],
};

export const IngenBarn: Story = {
    render: () => <BarnSteg />,
    decorators: [
        (Story) =>
            withSøknadAppContext(Story, {
                registrerteBarn: [],
            }),
    ],
};

export const FlereBarn: Story = {
    render: () => <BarnSteg />,
    decorators: [
        (Story) =>
            withSøknadAppContext(Story, {
                registrerteBarn: [...mockRegistrerteBarn, ...mockRegistrerteBarn],
            }),
    ],
};
