import { createISODate } from '@sif/utils';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { storySøknadsdata, withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { AnnenForelderSituasjon, type Søknadsdata } from '../../types/Soknadsdata';
import { SøknadStepId } from '../../types/SoknadStepId';
import { OppsummeringSteg } from './OppsummeringSteg';

const meta: Meta<typeof OppsummeringSteg> = {
    title: 'Steg/4. Oppsummering',
    component: OppsummeringSteg,
};
export default meta;

export const KjentSluttdato: StoryObj<typeof OppsummeringSteg> = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.OPPSUMMERING)],
};

const ukjentSluttdato = {
    ...storySøknadsdata,
    [SøknadStepId.ANNEN_FORELDERS_SITUASJON]: {
        situasjon: AnnenForelderSituasjon.ANNET,
        situasjonBeskrivelse: 'En situasjon utenfor egen kontroll',
        periodeFraOgMed: createISODate('2026-01-01'),
        periodeOver6Måneder: false,
    },
    [SøknadStepId.OM_BARNA]: {
        andreBarn: [{ id: 'barn-1', navn: 'Gamma Foster', fnr: '09847696068' }],
    },
} satisfies Søknadsdata;

export const UkjentSluttdato: StoryObj<typeof OppsummeringSteg> = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.OPPSUMMERING, {
                søknadsdata: ukjentSluttdato,
            }),
    ],
};
