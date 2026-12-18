import type { Meta, StoryObj } from '@storybook/react-vite';

import { withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { OmBarnaSteg } from './OmBarnaSteg';

const meta: Meta<typeof OmBarnaSteg> = {
    title: 'Steg/3. Om barn',
    component: OmBarnaSteg,
};
export default meta;

export const RegistrerteBarn: StoryObj<typeof OmBarnaSteg> = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.OM_BARNA)],
};

export const IngenRegistrerteBarn: StoryObj<typeof OmBarnaSteg> = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.OM_BARNA, { registrerteBarn: [] })],
};
