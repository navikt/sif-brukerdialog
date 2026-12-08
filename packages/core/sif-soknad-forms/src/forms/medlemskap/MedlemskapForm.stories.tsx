import { Page } from '@navikt/ds-react';
import { SifForm, YesOrNo } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui/components';
import { dateToISODate } from '@sif/utils';
import type { Meta, StoryObj } from '@storybook/react-vite';
import dayjs from 'dayjs';
import { useFormContext } from 'react-hook-form';

import { BostedUtland } from '../../dialogs/bosted-utland';
import { withRHFForm } from '../../storybook/decorators/withRHFForm';
import { MedlemskapForm } from './MedlemskapForm';
import type { MedlemskapFormValues } from './types';

const today = dayjs();

const sisteUtenlandsopphold: BostedUtland = {
    id: 'siste-12-maneder',
    landkode: 'SWE',
    landnavn: 'Sverige',
    periode: {
        from: dateToISODate(today.subtract(8, 'month')),
        to: dateToISODate(today.subtract(6, 'month')),
    },
};

const nesteUtenlandsopphold: BostedUtland = {
    id: 'neste-12-maneder',
    landkode: 'DNK',
    landnavn: 'Danmark',
    periode: {
        from: dateToISODate(today.add(1, 'month')),
        to: dateToISODate(today.add(3, 'month')),
    },
};

function MedlemskapFormStory() {
    const methods = useFormContext<MedlemskapFormValues>();

    return (
        <Page>
            <Page.Block as="main" width="md" gutters>
                <SifForm
                    methods={methods}
                    onSubmit={() => undefined}
                    buttons={<FormLayout.FormButtons />}>
                    <MedlemskapForm />
                </SifForm>
            </Page.Block>
        </Page>
    );
}

const meta = {
    title: 'Forms/Medlemskap/Form',
    component: MedlemskapFormStory,
    decorators: [withRHFForm],
} satisfies Meta<typeof MedlemskapFormStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Ubesvart: Story = {
    parameters: {
        rhf: {
            defaultValues: {},
        },
    },
};

export const MedNeiSvar: Story = {
    parameters: {
        rhf: {
            defaultValues: {
                harBoddUtenforNorgeSiste12Mnd: YesOrNo.NO,
                utenlandsoppholdSiste12Mnd: [],
                skalBoUtenforNorgeNeste12Mnd: YesOrNo.NO,
                utenlandsoppholdNeste12Mnd: [],
            } satisfies MedlemskapFormValues,
        },
    },
};

export const MedUtenlandsopphold: Story = {
    parameters: {
        rhf: {
            defaultValues: {
                harBoddUtenforNorgeSiste12Mnd: YesOrNo.YES,
                utenlandsoppholdSiste12Mnd: [sisteUtenlandsopphold],
                skalBoUtenforNorgeNeste12Mnd: YesOrNo.YES,
                utenlandsoppholdNeste12Mnd: [nesteUtenlandsopphold],
            } satisfies MedlemskapFormValues,
        },
    },
};
