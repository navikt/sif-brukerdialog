import type { Meta, StoryObj } from '@storybook/react-vite';

import { withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { LegeerklæringSteg } from './LegeerklæringSteg';

const meta: Meta<typeof LegeerklæringSteg> = {
    title: 'Steg/Legeerklæring',
    component: LegeerklæringSteg,
};

export default meta;

type Story = StoryObj<typeof LegeerklæringSteg>;

export const Legeerklæring: Story = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.LEGEERKLÆRING)],
};

export const EttersenderVedlegg: Story = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.LEGEERKLÆRING, { utfylt: true })],
};
