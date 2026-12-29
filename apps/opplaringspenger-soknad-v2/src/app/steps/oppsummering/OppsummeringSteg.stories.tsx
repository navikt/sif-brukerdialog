import type { Meta, StoryObj } from '@storybook/react-vite';

import { storySøknadsdata, withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { OppsummeringSteg } from './OppsummeringSteg';

const meta: Meta<typeof OppsummeringSteg> = {
    title: 'Steg/Oppsummering',
    component: OppsummeringSteg,
};

export default meta;

type Story = StoryObj<typeof OppsummeringSteg>;

export const Utfylt: Story = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.OPPSUMMERING)],
};

export const ManglerOpplysninger: Story = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.OPPSUMMERING, {
                søknadsdata: {
                    ...storySøknadsdata,
                    [SøknadStepId.KURS]: undefined,
                },
            }),
    ],
};
