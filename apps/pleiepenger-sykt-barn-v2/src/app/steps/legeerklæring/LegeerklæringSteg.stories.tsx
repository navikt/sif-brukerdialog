import { Meta, StoryObj } from '@storybook/react-vite';

import { withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { LegeerklæringSteg } from './LegeerklæringSteg';

const meta: Meta<typeof LegeerklæringSteg> = {
    title: 'Steg/Legeerklæring',
    component: LegeerklæringSteg,
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.LEGEERKLÆRING)],
};

export default meta;

export const Legeerklæring: StoryObj<typeof LegeerklæringSteg> = {};
