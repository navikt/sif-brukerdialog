import { DateDurationMap, dateToISODate, ISODate } from '@sif/utils';
import type { Meta, StoryObj } from '@storybook/react-vite';
import dayjs from 'dayjs';

import { StorybookDecorator } from '../../storybook/StorybookDecorator';
import { TidsbrukKalender } from './TidsbrukKalender';

const månedStart = dayjs().startOf('month');
const dato = (dag: number): ISODate => dateToISODate(månedStart.date(dag));

const måned = { from: dato(1), to: dateToISODate(månedStart.endOf('month')) };

const dagerMedTidOpprinnelig: DateDurationMap = {
    [dato(3)]: { hours: '4', minutes: '0' },
    [dato(4)]: { hours: '2', minutes: '30' },
    [dato(10)]: { hours: '7', minutes: '30' },
};

const dagerMedTid: DateDurationMap = {
    ...dagerMedTidOpprinnelig,
    [dato(4)]: { hours: '3', minutes: '0' },
    [dato(12)]: { hours: '1', minutes: '15' },
};

const meta = {
    title: 'Components/TidsbrukKalender',
    component: TidsbrukKalender,
    decorators: [StorybookDecorator],
    args: {
        måned,
        dagerMedTid,
        onDateClick: () => undefined,
    },
    render: (args) => (
        <div style={{ maxWidth: 720 }}>
            <TidsbrukKalender {...args} />
        </div>
    ),
} satisfies Meta<typeof TidsbrukKalender>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Standard: Story = {};

export const MedOpprinneligTid: Story = {
    args: {
        dagerMedTidOpprinnelig,
        visOpprinneligTid: true,
    },
};

export const MedUtilgjengeligeDager: Story = {
    args: {
        utilgjengeligeDatoer: [dato(17), dato(18), dato(19)],
    },
};

export const UtenKlikk: Story = {
    args: {
        onDateClick: undefined,
    },
};
