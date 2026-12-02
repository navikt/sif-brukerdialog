import { Heading, VStack } from '@navikt/ds-react';
import { OppgaveYtelsetype } from '@sif/ung-brukerdialog-api';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { IntlDecorator } from '../../../storybook/IntlDecorator';
import { OppgaveLovverkTable } from './OppgaveLovverkTable';

const meta: Meta = {
    title: 'Oppgaver/3. Ungdomsprogramytelsen/Regelverk',
    decorators: [IntlDecorator],
};
export default meta;

type Story = StoryObj;

export const Regelverk: Story = {
    name: 'Oppgaver og regelverk',
    render: () => (
        <VStack gap="space-24">
            <Heading level="1" size="large">
                Ungdomsprogramytelsen: oppgaver og regelverk
            </Heading>
            <OppgaveLovverkTable ytelsetype={OppgaveYtelsetype.UNGDOMSYTELSE} />
        </VStack>
    ),
};
