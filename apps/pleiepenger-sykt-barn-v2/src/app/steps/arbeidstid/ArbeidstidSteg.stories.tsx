import { createISODuration } from '@sif/utils';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { storySøknadsdata, withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import type { Søknadsdata } from '../../types/Soknadsdata';
import { SøknadStepId } from '../../types/SoknadStepId';
import { ArbeidstidSteg } from './ArbeidstidSteg';

const meta: Meta<typeof ArbeidstidSteg> = {
    title: 'Steg/Arbeidstid',
    component: ArbeidstidSteg,
};

export default meta;

type Story = StoryObj<typeof ArbeidstidSteg>;

export const Arbeidsgiver: Story = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.ARBEIDSTID)],
};

export const ArbeidsgiverOgFrilans: Story = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.ARBEIDSTID, {
                søknadsdata: {
                    ...storySøknadsdata,
                    [SøknadStepId.ARBEIDSSITUASJON]: {
                        ...storySøknadsdata[SøknadStepId.ARBEIDSSITUASJON]!,
                        frilans: {
                            harInntektSomFrilanser: true,
                            type: 'FRILANS',
                            misterHonorar: false,
                            startetFørSisteTreHeleMåneder: true,
                            jobberFortsattSomFrilans: true,
                            timerPerUke: createISODuration('PT10H0M'),
                        },
                    },
                } satisfies Søknadsdata,
            }),
    ],
};
