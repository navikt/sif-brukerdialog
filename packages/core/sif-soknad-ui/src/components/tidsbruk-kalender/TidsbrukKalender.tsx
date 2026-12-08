import './tidsbrukKalender.css';

import { BodyShort } from '@navikt/ds-react';
import { DateDurationMap, dateFormatter, DateRange, Duration, ensureDuration, ISODate } from '@sif/utils';
import dayjs from 'dayjs';
import { ReactNode } from 'react';

import { CalendarGrid } from '../calendar-grid/CalendarGrid';
import { TidRenderer, TidsbrukKalenderDag, TidsbrukKalenderDagFooterRenderer } from './TidsbrukKalenderDag';

export type { TidRenderer, TidsbrukKalenderDagFooterRenderer };

type KalenderDag = {
    tid?: Duration;
    prosent?: number;
    tidOpprinnelig?: Duration;
    prosentOpprinnelig?: number;
};

export interface TidsbrukKalenderProps {
    måned: DateRange;
    dagerMedTid: DateDurationMap;
    dagerMedTidOpprinnelig?: DateDurationMap;
    utilgjengeligeDatoer?: ISODate[];
    utilgjengeligDagInfo?: string;
    skjulTommeDagerIListe?: boolean;
    visOpprinneligTid?: boolean;
    skjulUkerMedKunUtilgjengeligeDager?: boolean;
    skjulDato?: (dato: ISODate) => boolean;
    visBakgrunnPåDagerMedTid?: boolean;
    onDateClick?: (dato: ISODate) => void;
    tomUkeContentRenderer?: () => ReactNode;
    tidRenderer?: TidRenderer;
    opprinneligTidRenderer?: TidRenderer;
    footerRenderer?: TidsbrukKalenderDagFooterRenderer;
}

const getKalenderdager = (
    dagerMedTid: DateDurationMap,
    dagerMedTidOpprinnelig: DateDurationMap,
): Record<ISODate, KalenderDag> => {
    const kalenderdager: Record<ISODate, KalenderDag> = {};
    Object.entries(dagerMedTid).forEach(([dato, { hours, minutes, percentage }]) => {
        kalenderdager[dato as ISODate] = { tid: { hours, minutes }, prosent: percentage };
    });
    Object.entries(dagerMedTidOpprinnelig).forEach(([dato, tidOpprinnelig]) => {
        kalenderdager[dato as ISODate] = {
            ...kalenderdager[dato as ISODate],
            tidOpprinnelig,
            prosentOpprinnelig: tidOpprinnelig.percentage,
        };
    });
    return kalenderdager;
};

const DatoKort = ({ dato }: { dato: ISODate }) => (
    <>
        <span aria-hidden={true}>{dayjs(dato).format('D.')}</span>
        <BodyShort as="span" visuallyHidden>
            {dateFormatter.dayDateShortMonthYear(dato)}
        </BodyShort>
    </>
);

export const TidsbrukKalender = ({
    måned,
    dagerMedTid,
    dagerMedTidOpprinnelig = {},
    utilgjengeligeDatoer,
    utilgjengeligDagInfo,
    skjulTommeDagerIListe,
    visOpprinneligTid,
    skjulUkerMedKunUtilgjengeligeDager,
    skjulDato,
    visBakgrunnPåDagerMedTid,
    onDateClick,
    tidRenderer,
    opprinneligTidRenderer,
    tomUkeContentRenderer,
    footerRenderer,
}: TidsbrukKalenderProps) => {
    const kalenderdager = getKalenderdager(dagerMedTid, dagerMedTidOpprinnelig);

    return (
        <CalendarGrid
            month={måned}
            disabledDates={utilgjengeligeDatoer}
            disabledDateInfo={utilgjengeligDagInfo}
            hideEmptyContentInListMode={skjulTommeDagerIListe}
            hideWeeksWithOnlyDisabledContent={skjulUkerMedKunUtilgjengeligeDager}
            hideDate={skjulDato}
            highlightDatesWithContent={visBakgrunnPåDagerMedTid}
            onDateClick={onDateClick}
            allDaysInWeekDisabledContentRenderer={tomUkeContentRenderer}
            dateRendererShort={(dato) => <DatoKort dato={dato} />}
            dateContentRenderer={(dato) => {
                const dag = kalenderdager[dato];
                return dag ? (
                    <TidsbrukKalenderDag
                        dato={dato}
                        tid={dag.tid ? ensureDuration(dag.tid) : undefined}
                        prosent={dag.prosent}
                        prosentOpprinnelig={dag.prosentOpprinnelig}
                        tidRenderer={tidRenderer}
                        opprinneligTidRenderer={opprinneligTidRenderer}
                        tidOpprinnelig={dag.tidOpprinnelig}
                        visOpprinneligTid={visOpprinneligTid}
                        footerRenderer={footerRenderer}
                    />
                ) : (
                    null
                );
            }}
        />
    );
};
