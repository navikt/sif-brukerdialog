import { dateToISODate, getDagensDatoIOslo } from '@sif/utils';
import { Meta, StoryObj } from '@storybook/react-vite';
import dayjs from 'dayjs';

import { storySøknadsdata, withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import type { Søknadsdata } from '../../types/Soknadsdata';
import { SøknadStepId } from '../../types/SoknadStepId';
import { OmsorgstilbudSteg } from './OmsorgstilbudSteg';

const meta: Meta<typeof OmsorgstilbudSteg> = {
    title: 'Steg/Omsorgstilbud',
    component: OmsorgstilbudSteg,
};

export default meta;

type Story = StoryObj<typeof OmsorgstilbudSteg>;

const idag = dayjs(getDagensDatoIOslo());
const storyMedPeriode = (fraOgMed: dayjs.Dayjs, tilOgMed: dayjs.Dayjs): Søknadsdata => ({
    ...storySøknadsdata,
    [SøknadStepId.SOKNADSPERIODE]: {
        ...storySøknadsdata[SøknadStepId.SOKNADSPERIODE]!,
        fraOgMed: dateToISODate(fraOgMed),
        tilOgMed: dateToISODate(tilOgMed),
    },
});

export const KunFortid: Story = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.OMSORGSTILBUD, {
                søknadsdata: storyMedPeriode(idag.subtract(3, 'month'), idag.subtract(1, 'day')),
            }),
    ],
};

export const FortidOgFremtid: Story = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.OMSORGSTILBUD, {
                søknadsdata: storyMedPeriode(idag.subtract(1, 'month'), idag.add(3, 'month')),
            }),
    ],
};

export const KunFremtid: Story = {
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.OMSORGSTILBUD, {
                søknadsdata: storyMedPeriode(idag.add(1, 'month'), idag.add(3, 'month')),
            }),
    ],
};
