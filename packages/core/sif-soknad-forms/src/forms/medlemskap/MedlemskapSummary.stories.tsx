import { Page } from '@navikt/ds-react';
import { dateToISODate } from '@sif/utils';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { MedlemskapSummary } from './MedlemskapSummary';
import type { MedlemskapSummaryData } from './types';

type StoryProps = {
    medlemskap: MedlemskapSummaryData;
    onEdit?: () => void;
};

function MedlemskapSummaryStory(props: StoryProps) {
    return <MedlemskapSummary {...props} />;
}

const meta: Meta<typeof MedlemskapSummaryStory> = {
    title: 'Forms/Medlemskap/Summary',
    component: MedlemskapSummaryStory,
    decorators: [
        (Story) => (
            <Page>
                <Page.Block as="main" width="md" gutters>
                    <Story />
                </Page.Block>
            </Page>
        ),
    ],
};

export default meta;

type Story = StoryObj<typeof meta>;

export const UtenUtenlandsopphold: Story = {
    args: {
        medlemskap: {
            harBoddIUtlandetSiste12Mnd: false,
            utenlandsoppholdSiste12Mnd: [],
            skalBoIUtlandetNeste12Mnd: false,
            utenlandsoppholdNeste12Mnd: [],
        },
    },
};

export const MedBlandetSvar: Story = {
    args: {
        medlemskap: {
            harBoddIUtlandetSiste12Mnd: true,
            utenlandsoppholdSiste12Mnd: [
                {
                    fraOgMed: dateToISODate('2025-08-01'),
                    tilOgMed: dateToISODate('2025-09-15'),
                    landkode: 'SWE',
                    landnavn: 'Sverige',
                },
            ],
            skalBoIUtlandetNeste12Mnd: false,
            utenlandsoppholdNeste12Mnd: [],
        },
    },
};

export const MedOppholdBeggePerioder: Story = {
    args: {
        medlemskap: {
            harBoddIUtlandetSiste12Mnd: true,
            utenlandsoppholdSiste12Mnd: [
                {
                    fraOgMed: dateToISODate('2025-08-01'),
                    tilOgMed: dateToISODate('2025-09-15'),
                    landkode: 'SWE',
                    landnavn: 'Sverige',
                },
            ],
            skalBoIUtlandetNeste12Mnd: true,
            utenlandsoppholdNeste12Mnd: [
                {
                    fraOgMed: dateToISODate('2027-01-05'),
                    tilOgMed: dateToISODate('2027-03-20'),
                    landkode: 'DNK',
                    landnavn: 'Danmark',
                },
            ],
        },
        onEdit: () => undefined,
    },
};
