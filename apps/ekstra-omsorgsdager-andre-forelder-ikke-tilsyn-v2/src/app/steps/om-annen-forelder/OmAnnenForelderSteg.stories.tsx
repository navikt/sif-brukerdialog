import type { Meta, StoryObj } from '@storybook/react-vite';

import { withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { OmAnnenForelderSteg } from './OmAnnenForelderSteg';

const meta: Meta<typeof OmAnnenForelderSteg> = {
    title: 'Steg/1. Om den andre forelderen',
    component: OmAnnenForelderSteg,
};
export default meta;

export const TomtSteg: StoryObj<typeof OmAnnenForelderSteg> = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.OM_ANNEN_FORELDER)],
};
