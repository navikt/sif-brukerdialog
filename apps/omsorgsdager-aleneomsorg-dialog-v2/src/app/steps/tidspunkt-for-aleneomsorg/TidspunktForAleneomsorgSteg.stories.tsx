import type { Meta, StoryObj } from '@storybook/react-vite';

import { withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { TidspunktForAleneomsorgSteg } from './TidspunktForAleneomsorgSteg';

const meta: Meta<typeof TidspunktForAleneomsorgSteg> = {
    title: 'Steg/2. Tidspunkt for aleneomsorg',
    component: TidspunktForAleneomsorgSteg,
};

export default meta;

type Story = StoryObj<typeof TidspunktForAleneomsorgSteg>;

export const MedRegistrertBarn: Story = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.TIDSPUNKT_FOR_ALENEOMSORG)],
};
