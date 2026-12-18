import type { Meta, StoryObj } from '@storybook/react-vite';

import { withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { AnnenForeldersSituasjonSteg } from './AnnenForeldersSituasjonSteg';

const meta: Meta<typeof AnnenForeldersSituasjonSteg> = {
    title: 'Steg/2. Den andre forelderens situasjon',
    component: AnnenForeldersSituasjonSteg,
};
export default meta;

export const TomtSteg: StoryObj<typeof AnnenForeldersSituasjonSteg> = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.ANNEN_FORELDERS_SITUASJON)],
};
