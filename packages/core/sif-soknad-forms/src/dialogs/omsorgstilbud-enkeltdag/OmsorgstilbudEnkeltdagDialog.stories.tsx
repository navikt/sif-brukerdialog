import { TidsbrukKalender } from '@sif/soknad-ui/components';
import { DateDurationMap, dateToISODate, ISODate } from '@sif/utils';
import type { Meta, StoryObj } from '@storybook/react-vite';
import dayjs from 'dayjs';
import { useState } from 'react';

import { StoryFrame } from '../../storybook/components/StoryFrame';
import { OmsorgstilbudEnkeltdagDialog } from './OmsorgstilbudEnkeltdagDialog';

const månedStart = dayjs().startOf('month');
const måned = { from: dateToISODate(månedStart), to: dateToISODate(månedStart.endOf('month')) };
const søknadsperiode = { from: måned.from, to: dateToISODate(månedStart.add(2, 'month').endOf('month')) };

const OmsorgstilbudKalenderOgDialogStory = () => {
    const [dagerMedTid, setDagerMedTid] = useState<DateDurationMap>({
        [dateToISODate(månedStart.add(2, 'day'))]: { hours: '4', minutes: '0' },
    });
    const [valgtDato, setValgtDato] = useState<ISODate>();

    return (
        <>
            <TidsbrukKalender måned={måned} dagerMedTid={dagerMedTid} onDateClick={setValgtDato} />
            {valgtDato && (
                <OmsorgstilbudEnkeltdagDialog
                    open={true}
                    formProps={{
                        dato: valgtDato,
                        tid: dagerMedTid[valgtDato],
                        søknadsperiode,
                        månedISøknadsperiode: måned,
                        introRenderer: () =>
                            'Du skal kun fylle inn endringer som er faste og regelmessige. Skal du fjerne omsorgstilbud, svarer du nei.',
                        onSubmit: ({ dagerMedTid: endring }) => {
                            setDagerMedTid((current) => ({ ...current, ...endring }));
                            setValgtDato(undefined);
                        },
                        onCancel: () => setValgtDato(undefined),
                    }}
                />
            )}
        </>
    );
};

const meta: Meta<typeof OmsorgstilbudKalenderOgDialogStory> = {
    title: 'Dialogs/OmsorgstilbudEnkeltdag',
    component: OmsorgstilbudKalenderOgDialogStory,
    decorators: [
        (Story) => (
            <StoryFrame maxWidth={720} minHeight={700}>
                <Story />
            </StoryFrame>
        ),
    ],
} satisfies Meta<typeof OmsorgstilbudKalenderOgDialogStory>;

export default meta;

export const KalenderOgDialog: StoryObj<typeof meta> = {};
