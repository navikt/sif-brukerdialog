import type { Arbeidsgivere } from '@sif/api/k9-brukerdialog-prosessering';
import {
    arbeidsgivansenAS,
    norskBedriftAS,
} from '@sif/api/mock-data';
import { createISODate } from '@sif/utils';
import { Meta, StoryObj } from '@storybook/react-vite';

import { withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { SøknadStepId } from '../../types/SoknadStepId';
import { ArbeidssituasjonSteg } from './ArbeidssituasjonSteg';

const frilansoppdrag = [
    {
        type: 'OPPDRAG',
        navn: 'TANKEVERKET',
        organisasjonsnummer: '123123123',
        ansattFom: createISODate('2003-01-16'),
    },
    {
        type: 'OPPDRAG',
        navn: 'KREATIVITET AS',
        organisasjonsnummer: '456456456',
        ansattFom: createISODate('2020-01-01'),
    },
];

const getArbeidsgivere = (antallArbeidsgivere: number, antallFrilansoppdrag: number): Arbeidsgivere => ({
    organisasjoner: [arbeidsgivansenAS, norskBedriftAS].slice(0, antallArbeidsgivere),
    privateArbeidsgivere: [],
    frilansoppdrag: frilansoppdrag.slice(0, antallFrilansoppdrag),
});

const meta: Meta<typeof ArbeidssituasjonSteg> = {
    title: 'Steg/Arbeidssituasjon',
    component: ArbeidssituasjonSteg,
};

export default meta;

type Story = StoryObj<typeof ArbeidssituasjonSteg>;

const story = (antallArbeidsgivere: number, antallFrilansoppdrag: number): Story => ({
    decorators: [
        (Story) =>
            withSøknadStepStory(Story, SøknadStepId.ARBEIDSSITUASJON, {
                arbeidsgivere: getArbeidsgivere(antallArbeidsgivere, antallFrilansoppdrag),
            }),
    ],
});

export const IngenArbeidsgivere = story(0, 0);
export const EnArbeidsgiverOgFrilansoppdrag = story(1, 1);
export const ToArbeidsgivere = story(2, 0);
