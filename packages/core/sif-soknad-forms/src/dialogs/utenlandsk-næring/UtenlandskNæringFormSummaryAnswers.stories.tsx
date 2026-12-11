import { FormSummary } from '@navikt/ds-react';
import { dateToISODate } from '@sif/utils';
import type { Meta, StoryObj } from '@storybook/react-vite';
import dayjs from 'dayjs';

import { StoryFrame } from '../../storybook/components/StoryFrame';
import {
    UtenlandskNæringFormSummaryAnswers,
    UtenlandskNæringFormSummaryData,
} from './UtenlandskNæringFormSummaryAnswers';

type StoryProps = {
    næring: UtenlandskNæringFormSummaryData;
};

function UtenlandskNæringFormSummaryAnswersStory({ næring }: StoryProps) {
    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">Næringsvirksomhet i annet EØS-land</FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>Virksomhet</FormSummary.Label>
                    <FormSummary.Value>
                        <UtenlandskNæringFormSummaryAnswers næring={næring} />
                    </FormSummary.Value>
                </FormSummary.Answer>
            </FormSummary.Answers>
        </FormSummary>
    );
}

const idag = dayjs();
const næring: UtenlandskNæringFormSummaryData = {
    navnPåVirksomheten: 'Nordisk Design AB',
    næringstype: 'ANNEN',
    land: {
        landkode: 'SE',
        landnavn: 'Sverige',
    },
    organisasjonsnummer: 'SE-1234567890',
    fraOgMed: dateToISODate(idag.subtract(18, 'month')),
};

const meta: Meta<typeof UtenlandskNæringFormSummaryAnswersStory> = {
    title: 'Dialogs/UtenlandskNæring/FormSummary',
    component: UtenlandskNæringFormSummaryAnswersStory,
    decorators: [
        (Story) => (
            <StoryFrame maxWidth={720} minHeight={400}>
                <Story />
            </StoryFrame>
        ),
    ],
    args: { næring },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Pågående: Story = {};

export const AvsluttetUtenIdentifikasjonsnummer: Story = {
    args: {
        næring: {
            ...næring,
            organisasjonsnummer: undefined,
            tilOgMed: dateToISODate(idag.subtract(1, 'month')),
        },
    },
};
