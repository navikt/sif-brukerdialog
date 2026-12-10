import { Meta, StoryObj } from '@storybook/react-vite';

import { withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { OmsorgstilbudSteg } from './OmsorgstilbudSteg';

const meta: Meta<typeof OmsorgstilbudSteg> = {
    title: 'Steg/Omsorgstilbud',
    component: OmsorgstilbudSteg,
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.OMSORGSTILBUD)],
};

export default meta;

export const Omsorgstilbud: StoryObj<typeof OmsorgstilbudSteg> = {};
