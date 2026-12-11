import { mockRegistrerteBarn } from '@sif/api/mock-data';
import { createISODate } from '@sif/utils';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { OmOmsorgenForBarnSteg } from './OmOmsorgenForBarnSteg';

const meta: Meta<typeof OmOmsorgenForBarnSteg> = {
    title: 'Steg/1. Om omsorgen for barn',
    component: OmOmsorgenForBarnSteg,
};

export default meta;

type Story = StoryObj<typeof OmOmsorgenForBarnSteg>;

export const IngenBarn: Story = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.OM_OMSORGEN_FOR_BARN, {
                registrerteBarn: [],
            }),
    ],
};

export const EttBarn: Story = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.OM_OMSORGEN_FOR_BARN)],
};

export const ToBarn: Story = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.OM_OMSORGEN_FOR_BARN, {
                registrerteBarn: [
                    ...mockRegistrerteBarn,
                    {
                        ...mockRegistrerteBarn[0],
                        aktørId: 'aktør-2',
                        fornavn: 'To',
                        fødselsdato: createISODate('2019-06-15'),
                    },
                ],
            }),
    ],
};
