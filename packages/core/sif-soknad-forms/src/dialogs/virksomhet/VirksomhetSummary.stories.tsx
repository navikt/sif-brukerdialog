import { FormSummary } from '@navikt/ds-react';
import { YesOrNo } from '@sif/rhf';
import { dateToISODate } from '@sif/utils';
import type { Meta, StoryObj } from '@storybook/react-vite';
import dayjs from 'dayjs';

import { StoryFrame } from '../../storybook/components/StoryFrame';
import { type Virksomhet } from './index';
import {
    exampleVirksomhet,
    nyoppstartetVirksomhet,
    pågåendeVirksomhet,
    virksomhetMedVarigEndring,
} from './mockData';
import { type VirksomhetSummaryLabelStyle } from './VirksomhetPeriodeFormSummaryAnswers';
import { VirksomhetSummary } from './VirksomhetSummary';

type StoryProps = {
    virksomhet: Virksomhet;
    harFlereVirksomheter?: boolean;
    variant?: 'summary' | 'expansion-card';
    labelStyle?: VirksomhetSummaryLabelStyle;
};

function VirksomhetSummaryStory({ variant = 'expansion-card', ...props }: StoryProps) {
    const summary = <VirksomhetSummary {...props} variant={variant} />;

    if (variant === 'expansion-card') {
        return summary;
    }

    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">Næringsvirksomhet</FormSummary.Heading>
            </FormSummary.Header>
            {summary}
        </FormSummary>
    );
}

const meta: Meta<typeof VirksomhetSummaryStory> = {
    title: 'Dialogs/Virksomhet/Summary',
    component: VirksomhetSummaryStory,
    decorators: [
        (Story) => (
            <StoryFrame maxWidth={720} minHeight={400}>
                <Story />
            </StoryFrame>
        ),
    ],
    args: {
        virksomhet: pågåendeVirksomhet,
        variant: 'expansion-card',
        labelStyle: 'question',
    },
    argTypes: {
        variant: { control: 'radio', options: ['summary', 'expansion-card'] },
        labelStyle: { control: 'radio', options: ['question', 'short'] },
    },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Pågående: Story = {};

export const Nyoppstartet: Story = {
    args: {
        virksomhet: nyoppstartetVirksomhet,
        harFlereVirksomheter: true,
    },
};

export const MedVarigEndring: Story = {
    args: {
        virksomhet: virksomhetMedVarigEndring,
    },
};

export const Oppsummering: Story = {
    args: {
        variant: 'summary',
    },
};

export const OppsummeringUtenRegnskapsfører: Story = {
    args: {
        virksomhet: exampleVirksomhet,
        variant: 'summary',
    },
};

export const FiskerIkkePåBladB: Story = {
    args: {
        virksomhet: {
            ...pågåendeVirksomhet,
            fiskerErPåBladB: YesOrNo.NO,
        },
        variant: 'summary',
    },
};

export const NyoppstartetIUtlandet: Story = {
    args: {
        virksomhet: nyoppstartetVirksomhet,
        harFlereVirksomheter: true,
        variant: 'summary',
    },
};

export const NyoppstartetMedTidligereYrkesaktivitet: Story = {
    args: {
        virksomhet: {
            ...nyoppstartetVirksomhet,
            harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene: YesOrNo.YES,
            blittYrkesaktivDato: dateToISODate(dayjs().subtract(8, 'months')),
        },
        variant: 'summary',
    },
};

export const OppsummeringMedVarigEndring: Story = {
    args: {
        virksomhet: {
            ...virksomhetMedVarigEndring,
            varigEndringINæringsinntekt_forklaring:
                'Mindre drift etter omlegging av virksomheten.\nNoen oppdrag ble også utsatt.',
        },
        variant: 'summary',
    },
};

export const KorteLabels: Story = {
    args: {
        virksomhet: virksomhetMedVarigEndring,
        labelStyle: 'short',
    },
};
