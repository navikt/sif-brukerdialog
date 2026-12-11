import { FormSummary } from '@navikt/ds-react';
import { YesOrNo } from '@sif/rhf';
import { dateToISODate } from '@sif/utils';
import type { Meta, StoryObj } from '@storybook/react-vite';
import dayjs from 'dayjs';

import { StoryFrame } from '../../storybook/components/StoryFrame';
import type { Virksomhet } from './index';
import {
    exampleVirksomhet,
    nyoppstartetVirksomhet,
    pågåendeVirksomhet,
    virksomhetMedVarigEndring,
} from './mockData';
import { VirksomhetFormSummaryAnswers } from './VirksomhetSummary';

type StoryProps = {
    virksomhet: Virksomhet;
    harFlereVirksomheter?: boolean;
};

function VirksomhetFormSummaryAnswersStory(props: StoryProps) {
    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">Næringsvirksomhet</FormSummary.Heading>
            </FormSummary.Header>
            <VirksomhetFormSummaryAnswers {...props} />
        </FormSummary>
    );
}

const meta: Meta<typeof VirksomhetFormSummaryAnswersStory> = {
    title: 'Dialogs/Virksomhet/FormSummary',
    component: VirksomhetFormSummaryAnswersStory,
    decorators: [
        (Story) => (
            <StoryFrame maxWidth={720} minHeight={400}>
                <Story />
            </StoryFrame>
        ),
    ],
    args: {
        virksomhet: pågåendeVirksomhet,
    },
} satisfies Meta<typeof VirksomhetFormSummaryAnswers>;

export default meta;

type Story = StoryObj<typeof meta>;

export const PågåendeMedRegnskapsfører: Story = {};

export const PågåendeUtenRegnskapsfører: Story = {
    args: {
        virksomhet: exampleVirksomhet,
    },
};

export const FiskerIkkePåBladB: Story = {
    args: {
        virksomhet: {
            ...pågåendeVirksomhet,
            fiskerErPåBladB: YesOrNo.NO,
        },
    },
};

export const NyoppstartetIUtlandet: Story = {
    args: {
        virksomhet: nyoppstartetVirksomhet,
        harFlereVirksomheter: true,
    },
};

export const NyoppstartetMedTidligereYrkesaktivitet: Story = {
    args: {
        virksomhet: {
            ...nyoppstartetVirksomhet,
            harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene: YesOrNo.YES,
            blittYrkesaktivDato: dateToISODate(dayjs().subtract(8, 'months')),
        },
    },
};

export const MedVarigEndring: Story = {
    args: {
        virksomhet: {
            ...virksomhetMedVarigEndring,
            varigEndringINæringsinntekt_forklaring:
                'Mindre drift etter omlegging av virksomheten.\nNoen oppdrag ble også utsatt.',
        },
    },
};
