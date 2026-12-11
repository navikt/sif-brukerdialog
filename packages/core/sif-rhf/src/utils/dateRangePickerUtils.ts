import { dateToISODate, ISODate, maxISODate, minISODate } from '@sif/utils';
import dayjs from 'dayjs';

export const getDateRangeDropdownCaption = (minDate: ISODate | undefined, maxDate: ISODate | undefined): boolean =>
    Boolean(minDate && maxDate && dayjs(maxDate).isAfter(dayjs(minDate).add(2, 'year'), 'day'));

export const getDateRangeMaxDate = (
    fromInputPropsMaxDate: ISODate | undefined,
    toDate: ISODate | undefined,
): ISODate | undefined => {
    if (!fromInputPropsMaxDate) {
        return toDate ? dateToISODate(toDate) : undefined;
    }
    if (!toDate) {
        return fromInputPropsMaxDate;
    }
    return minISODate([dateToISODate(toDate), fromInputPropsMaxDate]);
};

export const getDateRangeMinDate = (
    toInputPropsMinDate: ISODate | undefined,
    fromDate: ISODate | undefined,
): ISODate | undefined => {
    if (!toInputPropsMinDate) {
        return fromDate ? dateToISODate(fromDate) : undefined;
    }
    if (!fromDate) {
        return toInputPropsMinDate;
    }
    return maxISODate([dateToISODate(fromDate), toInputPropsMinDate]);
};
