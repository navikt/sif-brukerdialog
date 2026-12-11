import type { Meta, StoryObj } from '@storybook/react-vite';

import { storySøknadsdata, withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { BarnSammeAdresse } from '../../types/BarnSammeAdresse';
import { SøknadStepId } from '../../types/SoknadStepId';
import { DeltBostedSteg } from './DeltBostedSteg';

const meta: Meta<typeof DeltBostedSteg> = {
    title: 'Steg/3. Delt bosted',
    component: DeltBostedSteg,
};

export default meta;

export const DeltBosted: StoryObj<typeof DeltBostedSteg> = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.DELT_BOSTED, {
                søknadsdata: {
                    ...storySøknadsdata,
                    [SøknadStepId.OM_BARNET]: {
                        ...storySøknadsdata[SøknadStepId.OM_BARNET]!,
                        sammeAdresse: BarnSammeAdresse.JA_DELT_BOSTED,
                    },
                },
            }),
    ],
};
