import { mockRegistrertBarn } from '@sif/api/mock-data';
import { BarnType } from '@sif/soknad-forms';
import { createISODate } from '@sif/utils';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { storySøknadsdata, withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { type Søknadsdata, TidspunktForAleneomsorg } from '../../types/Soknadsdata';
import { SøknadStepId } from '../../types/SoknadStepId';
import { OppsummeringSteg } from './OppsummeringSteg';

const meta: Meta<typeof OppsummeringSteg> = {
    title: 'Steg/3. Oppsummering',
    component: OppsummeringSteg,
};

export default meta;

type Story = StoryObj<typeof OppsummeringSteg>;

export const MinimaltUtfylt: Story = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.OPPSUMMERING)],
};

const altUtfyltSøknadsdata = {
    ...storySøknadsdata,
    [SøknadStepId.OM_OMSORGEN_FOR_BARN]: {
        annetBarn: [
            {
                fnr: '12345678902',
                navn: 'Foster Barn',
                fødselsdato: createISODate('2018-02-03'),
                type: BarnType.fosterbarn,
            },
        ],
        harAleneomsorgFor: [mockRegistrertBarn.aktørId, '12345678902'],
    },
    [SøknadStepId.TIDSPUNKT_FOR_ALENEOMSORG]: {
        aleneomsorgTidspunkt: {
            [`idFnr_${mockRegistrertBarn.aktørId}`]: {
                tidspunktForAleneomsorg: TidspunktForAleneomsorg.TIDLIGERE,
            },
            idFnr_12345678902: {
                tidspunktForAleneomsorg: TidspunktForAleneomsorg.SISTE_2_ÅRENE,
                dato: createISODate('2026-05-12'),
            },
        },
    },
} satisfies Søknadsdata;

export const AltUtfylt: Story = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.OPPSUMMERING, {
                søknadsdata: altUtfyltSøknadsdata,
            }),
    ],
};
