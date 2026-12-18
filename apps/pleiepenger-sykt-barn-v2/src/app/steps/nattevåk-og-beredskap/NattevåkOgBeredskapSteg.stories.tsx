import { Meta, StoryObj } from '@storybook/react-vite';

import { withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { NattevåkOgBeredskapSteg } from './NattevåkOgBeredskapSteg';

const meta: Meta<typeof NattevåkOgBeredskapSteg> = {
    title: 'Steg/Nattevåk og beredskap',
    component: NattevåkOgBeredskapSteg,
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.NATTEVÅK_OG_BEREDSKAP)],
};

export default meta;

export const NattevåkOgBeredskap: StoryObj<typeof NattevåkOgBeredskapSteg> = {};
