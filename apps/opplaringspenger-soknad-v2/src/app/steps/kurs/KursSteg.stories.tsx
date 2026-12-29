import type { Meta, StoryObj } from '@storybook/react-vite';

import {
    storyFraOgMed,
    storySøknadsdata,
    storyTilOgMed,
    withSøknadStepStory,
} from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { KursSteg } from './KursSteg';

const meta: Meta<typeof KursSteg> = {
    title: 'Steg/Kurs',
    component: KursSteg,
};

export default meta;

type Story = StoryObj<typeof KursSteg>;

export const IkkeUtfylt: Story = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.KURS)],
};

export const Kursperiode: Story = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.KURS, { utfylt: true })],
};

export const Enkeltdager: Story = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.KURS, {
                utfylt: true,
                søknadsdata: {
                    ...storySøknadsdata,
                    [SøknadStepId.KURS]: {
                        ...storySøknadsdata[SøknadStepId.KURS]!,
                        enkeltdagEllerPeriode: 'ENKELTDAG',
                        søknadsdatoer: [storyFraOgMed, storyTilOgMed],
                        kursperioder: [],
                        kursdager: [
                            { id: 'kursdag-1', dato: storyFraOgMed },
                            { id: 'kursdag-2', dato: storyTilOgMed },
                        ],
                    },
                },
            }),
    ],
};
