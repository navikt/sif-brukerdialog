import type { Meta, StoryObj } from '@storybook/react-vite';

import { withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { OmBarnetSteg } from './OmBarnetSteg';

const meta: Meta<typeof OmBarnetSteg> = {
    title: 'Steg/1. Om barnet',
    component: OmBarnetSteg,
};

export default meta;

type Story = StoryObj<typeof OmBarnetSteg>;

export const MedRegistrerteBarn: Story = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.OM_BARNET)],
};

export const UtenRegistrerteBarn: Story = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.OM_BARNET, {
                barn: [],
            }),
    ],
};
