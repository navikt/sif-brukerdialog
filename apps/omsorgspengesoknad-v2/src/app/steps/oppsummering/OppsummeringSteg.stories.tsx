import { createISODate } from '@sif/utils';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { storySøknadsdata, withSøknadStepStory } from '../../../storybook/SøknadStepStory';
import { BarnSammeAdresse } from '../../types/BarnSammeAdresse';
import { SøkersRelasjonTilBarnet } from '../../types/SøkersRelasjonTilBarnet';
import { type Søknadsdata } from '../../types/Soknadsdata';
import { SøknadStepId } from '../../types/SoknadStepId';
import { OppsummeringSteg } from './OppsummeringSteg';

const meta: Meta<typeof OppsummeringSteg> = {
    title: 'Steg/4. Oppsummering',
    component: OppsummeringSteg,
};

export default meta;

type Story = StoryObj<typeof OppsummeringSteg>;

export const MinimaltUtfylt: Story = {
    decorators: [(Story) => withSøknadStepStory(Story, SøknadStepId.OPPSUMMERING)],
};

const altUtfyltSøknadsdata = {
    ...storySøknadsdata,
    [SøknadStepId.OM_BARNET]: {
        type: 'annetBarn',
        barnetsFødselsnummer: '12345678902',
        barnetsFødselsdato: createISODate('2018-02-03'),
        barnetsNavn: 'Annet Barn',
        søkersRelasjonTilBarnet: SøkersRelasjonTilBarnet.MOR,
        sammeAdresse: BarnSammeAdresse.JA_DELT_BOSTED,
        kroniskEllerFunksjonshemming: true,
        høyereRisikoForFravær: true,
        høyereRisikoForFraværBeskrivelse: 'Barnet må følge opp jevnlig.',
    },
    [SøknadStepId.LEGEERKLÆRING]: {
        vedlegg: [
            {
                id: 'legeerklaering-1',
                url: '/vedlegg/legeerklaering-1',
                backendUrl: 'https://api.example.com/vedlegg/legeerklaering-1',
                name: 'legeerklaering.pdf',
                size: 2048,
                type: 'application/pdf',
                lastModified: 1,
            },
        ],
    },
    [SøknadStepId.DELT_BOSTED]: {
        samværsavtale: [
            {
                id: 'samvaersavtale-1',
                url: '/vedlegg/samvaersavtale-1',
                backendUrl: 'https://api.example.com/vedlegg/samvaersavtale-1',
                name: 'samvaersavtale.pdf',
                size: 1024,
                type: 'application/pdf',
                lastModified: 1,
            },
        ],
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
