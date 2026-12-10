import { Meta, StoryObj } from '@storybook/react-vite';

import { withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { TidsromSteg } from './TidsromSteg';

const meta: Meta<typeof TidsromSteg> = {
    title: 'Steg/Tidsrom',
    component: TidsromSteg,
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.TIDSROM)],
};

export default meta;

export const Tidsrom: StoryObj<typeof TidsromSteg> = {};
