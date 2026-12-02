import { Meta, StoryObj } from '@storybook/react-vite';

import { withIntl } from '../../../../../storybook/decorators/withIntl';
import EndringerTekstoppsummering from './EndringerTekstoppsummering';

const meta: Meta<typeof EndringerTekstoppsummering> = {
    title: 'Component/EndringerTekstoppsummering',
    component: EndringerTekstoppsummering,
    decorators: [withIntl],
};

export default meta;

type Story = StoryObj<typeof EndringerTekstoppsummering>;

export const EttAvTreArbeidsforholdOgFerie: Story = {
    args: {
        endringer: {
            arbeidstid: { erEndret: true },
            ferie: { erEndret: true, harLagtTil: true, harFjernet: false },
            tilsynsordning: { erEndret: false },
            harIngenEndringer: false,
            harEndretAlt: false,
        },
    },
};

export const KunOmsorgstilbud: Story = {
    args: {
        endringer: {
            arbeidstid: { erEndret: false },
            ferie: { erEndret: false, harLagtTil: false, harFjernet: false },
            tilsynsordning: { erEndret: true },
            harIngenEndringer: false,
            harEndretAlt: false,
        },
    },
};

export const AltEndret: Story = {
    args: {
        endringer: {
            arbeidstid: { erEndret: true },
            ferie: { erEndret: true, harLagtTil: true, harFjernet: true },
            tilsynsordning: { erEndret: true },
            harIngenEndringer: false,
            harEndretAlt: true,
        },
    },
};
