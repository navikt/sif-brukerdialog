import type { Meta, StoryObj } from '@storybook/react-vite';

import { withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { LegeerklæringSteg } from './LegeerklæringSteg';

const meta: Meta<typeof LegeerklæringSteg> = {
    title: 'Steg/2. Legeerklæring',
    component: LegeerklæringSteg,
};

export default meta;

export const Legeerklæring: StoryObj<typeof LegeerklæringSteg> = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.LEGEERKLÆRING)],
};
