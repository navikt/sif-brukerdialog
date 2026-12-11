import { FormSummary } from '@navikt/ds-react';
import { dateToISODate } from '@sif/utils';
import type { Meta, StoryObj } from '@storybook/react-vite';
import dayjs from 'dayjs';

import { StoryFrame } from '../../storybook/components/StoryFrame';
import {
    OpptjeningUtlandFormSummaryAnswers,
    OpptjeningUtlandFormSummaryData,
} from './OpptjeningUtlandFormSummaryAnswers';
import { OpptjeningAktivitet } from './types';

type StoryProps = {
    opptjening: OpptjeningUtlandFormSummaryData;
};

function OpptjeningUtlandFormSummaryAnswersStory({ opptjening }: StoryProps) {
    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">Jobbet i annet EØS-land</FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>Arbeidsforhold</FormSummary.Label>
                    <FormSummary.Value>
                        <OpptjeningUtlandFormSummaryAnswers opptjening={opptjening} />
                    </FormSummary.Value>
                </FormSummary.Answer>
            </FormSummary.Answers>
        </FormSummary>
    );
}

const idag = dayjs();
const opptjening: OpptjeningUtlandFormSummaryData = {
    fraOgMed: dateToISODate(idag.subtract(3, 'month')),
    tilOgMed: dateToISODate(idag.subtract(1, 'month')),
    land: {
        landkode: 'SE',
        landnavn: 'Sverige',
    },
    opptjeningType: OpptjeningAktivitet.ARBEIDSTAKER,
    navn: 'Nordisk Omsorg AB',
};

const meta: Meta<typeof OpptjeningUtlandFormSummaryAnswersStory> = {
    title: 'Dialogs/OpptjeningUtland/FormSummary',
    component: OpptjeningUtlandFormSummaryAnswersStory,
    decorators: [
        (Story) => (
            <StoryFrame maxWidth={720} minHeight={400}>
                <Story />
            </StoryFrame>
        ),
    ],
    args: { opptjening },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Arbeidstaker: Story = {};

export const Frilanser: Story = {
    args: {
        opptjening: {
            ...opptjening,
            opptjeningType: OpptjeningAktivitet.FRILANSER,
            navn: 'Kari Nordmann',
        },
    },
};
