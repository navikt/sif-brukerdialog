import type { Meta, StoryObj } from '@storybook/react-vite';

import { storyArbeidsgivere, withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { ArbeidssituasjonSteg } from './ArbeidssituasjonSteg';

const meta: Meta<typeof ArbeidssituasjonSteg> = {
    title: 'Steg/Arbeidssituasjon',
    component: ArbeidssituasjonSteg,
};

export default meta;

type Story = StoryObj<typeof ArbeidssituasjonSteg>;

export const EnArbeidsgiver: Story = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.ARBEIDSSITUASJON)],
};

export const IngenArbeidsgivere: Story = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.ARBEIDSSITUASJON, {
                arbeidsgivere: { organisasjoner: [], privateArbeidsgivere: [], frilansoppdrag: [] },
            }),
    ],
};

export const ArbeidsgiverOgFrilansoppdrag: Story = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.ARBEIDSSITUASJON, {
                arbeidsgivere: {
                    ...storyArbeidsgivere,
                    frilansoppdrag: [
                        {
                            navn: 'HÅRREISENDE FRISØR',
                            organisasjonsnummer: '839942907',
                            ansattFom: storyArbeidsgivere.organisasjoner[0].ansattFom,
                            type: 'Organisasjon',
                        },
                    ],
                },
            }),
    ],
};
