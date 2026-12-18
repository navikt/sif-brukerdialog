import { Meta, StoryObj } from '@storybook/react-vite';

import { withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { SøknadsperiodeSteg } from './SøknadsperiodeSteg';

const meta: Meta<typeof SøknadsperiodeSteg> = {
    title: 'Steg/Periode med pleiepenger',
    component: SøknadsperiodeSteg,
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.SOKNADSPERIODE)],
};

export default meta;

export const Søknadsperiode: StoryObj<typeof SøknadsperiodeSteg> = {};
