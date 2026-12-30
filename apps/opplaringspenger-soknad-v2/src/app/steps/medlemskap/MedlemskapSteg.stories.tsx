import type { Meta, StoryObj } from '@storybook/react-vite';

import { withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { MedlemskapSteg } from './MedlemskapSteg';

const meta: Meta<typeof MedlemskapSteg> = {
    title: 'Steg/Medlemskap',
    component: MedlemskapSteg,
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.MEDLEMSKAP)],
};

export default meta;

export const Medlemskap: StoryObj<typeof MedlemskapSteg> = {};
