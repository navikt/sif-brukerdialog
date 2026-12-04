import './calendarGrid.css';

import { BodyShort } from '@navikt/ds-react';
import { dateFormatter, DateRange, dateToISODate, getDatesInDateRange, getDatesInMonth, isDateInDates,ISODate } from '@sif/utils';
import dayjs from 'dayjs';
import isoWeek from 'dayjs/plugin/isoWeek';
import { ReactNode, useRef } from 'react';

import { SifSoknadUiText } from '../../i18n';
import { useElementWidthIsWithinRange } from './useElementWidthIsWithinRange';

dayjs.extend(isoWeek);

interface WeekToRender {
    weekNumber: number;
    dates: ISODate[];
}

export interface CalendarGridProps {
    month: DateRange;
    renderAsList?: boolean;
    disabledDates?: ISODate[];
    disabledDateInfo?: string;
    hideEmptyContentInListMode?: boolean;
    hideWeeksWithOnlyDisabledContent?: boolean;
    onDateClick?: (date: ISODate) => void;
    dateContentRenderer: (date: ISODate, isDisabled?: boolean) => ReactNode;
    dateRendererShort?: (date: ISODate) => ReactNode;
    dateRendererFull?: (date: ISODate) => ReactNode;
    allDaysInWeekDisabledContentRenderer?: () => ReactNode;
}

const cls = (...classNames: Array<string | false | undefined>) => classNames.filter(Boolean).join(' ');

const isSameMonth = (date: ISODate, month: ISODate) => dayjs(date).isSame(month, 'month');

/** Legger til ukedager fra forrige måned slik at første uke starter på mandag */
const getFullWeeksForDates = (dates: ISODate[], month: ISODate): ISODate[] => {
    const firstDateInWeek = dayjs(dates[0]).startOf('isoWeek');
    if (firstDateInWeek.isSame(month, 'month')) {
        return dates;
    }
    return [
        ...getDatesInDateRange(
            {
                from: dateToISODate(firstDateInWeek),
                to: dateToISODate(dayjs(dates[0]).subtract(1, 'day')),
            },
            true,
        ),
        ...dates,
    ];
};

const getWeeks = (dates: ISODate[], month: ISODate): WeekToRender[] => {
    const weeks = new Map<number, ISODate[]>();
    getFullWeeksForDates(dates, month).forEach((date) => {
        const weekNumber = dayjs(date).isoWeek();
        weeks.set(weekNumber, [...(weeks.get(weekNumber) || []), date]);
    });
    return Array.from(weeks.entries())
        .filter(([, weekDates]) => weekDates.some((d) => isSameMonth(d, month)))
        .map(([weekNumber, weekDates]) => ({ weekNumber, dates: weekDates }));
};

const hasIncreasedFontSize = (defaultFontSize = 20): boolean => {
    const size = window.getComputedStyle?.(window.document.body).fontSize;
    return size ? parseInt(size.replace('px', ''), 10) > defaultFontSize : false;
};

const getMinWidthForGridView = () => (hasIncreasedFontSize() ? 600 : 500);

export const CalendarGrid = ({
    month,
    disabledDates,
    disabledDateInfo,
    renderAsList,
    hideEmptyContentInListMode,
    hideWeeksWithOnlyDisabledContent,
    onDateClick,
    dateContentRenderer,
    dateRendererShort = dateFormatter.compact,
    dateRendererFull = dateFormatter.dayDateMonth,
    allDaysInWeekDisabledContentRenderer,
}: CalendarGridProps) => {
    const weeks = getWeeks(getDatesInMonth(month.from, true), month.from);
    const calendarGridRef = useRef<HTMLDivElement>(null);

    const isTooNarrowForGridLayout = useElementWidthIsWithinRange(calendarGridRef, {
        min: 0,
        max: getMinWidthForGridView(),
    });

    const doRenderAsList = isTooNarrowForGridLayout || renderAsList;

    const renderDate = (date: ISODate) => {
        if (!isSameMonth(date, month.from)) {
            return <div key={date} aria-hidden={true} className="calendarGrid__day calendarGrid__day--outsideMonth" />;
        }
        const dateIsDisabled = isDateInDates(date, disabledDates);
        const content = (
            <>
                <span className="calendarGrid__date">
                    <span className="calendarGrid__date__full">
                        <span>{dateRendererFull(date)}</span>
                    </span>
                    <span className="calendarGrid__date__short">{dateRendererShort(date)}</span>
                </span>
                <div className="calendarGrid__day__content">{dateContentRenderer(date, dateIsDisabled)}</div>
            </>
        );
        const commonProps = {
            'data-testid': `calendar-grid-date-${date}`,
            title: dateIsDisabled ? disabledDateInfo : undefined,
            'aria-hidden': dateIsDisabled,
        };

        if (onDateClick && !dateIsDisabled) {
            return (
                <button
                    key={date}
                    type="button"
                    {...commonProps}
                    className="calendarGrid__day calendarGrid__day--button"
                    onClick={(evt) => {
                        evt.stopPropagation();
                        evt.preventDefault();
                        onDateClick(date);
                    }}>
                    {content}
                </button>
            );
        }
        return (
            <div
                key={date}
                {...commonProps}
                className={cls('calendarGrid__day', dateIsDisabled && 'calendarGrid__day--disabled')}>
                {content}
            </div>
        );
    };

    const renderWeek = ({ weekNumber, dates }: WeekToRender) => {
        const allDaysAreDisabledOrOutsideMonth = dates.every(
            (date) => isDateInDates(date, disabledDates) || !isSameMonth(date, month.from),
        );

        if (hideWeeksWithOnlyDisabledContent && allDaysAreDisabledOrOutsideMonth) {
            return null;
        }
        return [
            <div
                key={weekNumber}
                data-testid={`calendar-grid-week-number-${weekNumber}`}
                aria-hidden={true}
                className={cls(
                    'calendarGrid__weekNum',
                    allDaysAreDisabledOrOutsideMonth && 'calendarGrid__weekNum--empty',
                )}>
                <span className="calendarGrid__weekNum_label" role="presentation" aria-hidden={true}>
                    <SifSoknadUiText id="@sifSoknadUi.calendarGrid.Uke" />{' '}
                </span>
                <span>
                    <BodyShort as="span" visuallyHidden>
                        <SifSoknadUiText id="@sifSoknadUi.calendarGrid.Uke" />{' '}
                    </BodyShort>
                    {weekNumber}
                </span>
                {allDaysAreDisabledOrOutsideMonth && allDaysInWeekDisabledContentRenderer ? (
                    <div className="calendarGrid__allWeekDisabledContent">
                        {allDaysInWeekDisabledContentRenderer()}
                    </div>
                ) : undefined}
            </div>,
            dates.map(renderDate),
        ];
    };

    return (
        <div
            ref={calendarGridRef}
            className={cls(
                'calendarGrid',
                hideEmptyContentInListMode && 'calendarGrid--hideEmptyContentInListMode',
                doRenderAsList ? 'calendarGrid--list' : 'calendarGrid--grid',
            )}>
            <span aria-hidden={true} className="calendarGrid__dayHeader calendarGrid__dayHeader--week">
                <SifSoknadUiText id="@sifSoknadUi.calendarGrid.Uke" />
            </span>
            <span aria-hidden={true} className="calendarGrid__dayHeader">
                <SifSoknadUiText id="@sifSoknadUi.calendarGrid.Mandag" />
            </span>
            <span aria-hidden={true} className="calendarGrid__dayHeader">
                <SifSoknadUiText id="@sifSoknadUi.calendarGrid.Tirsdag" />
            </span>
            <span aria-hidden={true} className="calendarGrid__dayHeader">
                <SifSoknadUiText id="@sifSoknadUi.calendarGrid.Onsdag" />
            </span>
            <span aria-hidden={true} className="calendarGrid__dayHeader">
                <SifSoknadUiText id="@sifSoknadUi.calendarGrid.Torsdag" />
            </span>
            <span aria-hidden={true} className="calendarGrid__dayHeader">
                <SifSoknadUiText id="@sifSoknadUi.calendarGrid.Fredag" />
            </span>
            {weeks.map(renderWeek)}
        </div>
    );
};
