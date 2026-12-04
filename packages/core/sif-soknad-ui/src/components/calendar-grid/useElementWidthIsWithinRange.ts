import { debounce } from '@navikt/ds-react';
import { RefObject, useEffect, useLayoutEffect, useState } from 'react';

interface Range {
    min: number;
    max: number;
}

const isWidthInRange = (width: number | undefined, range: Range) =>
    width ? width <= range.max && width >= range.min : false;

export const useElementWidthIsWithinRange = (ref: RefObject<HTMLElement | null>, range: Range) => {
    const [width, setWidth] = useState<number>();

    useLayoutEffect(() => {
        setWidth(ref.current?.getBoundingClientRect().width);
    }, [ref]);

    useEffect(() => {
        const handleResize = debounce(() => setWidth(ref.current?.getBoundingClientRect().width));
        window.addEventListener('resize', handleResize);
        return () => {
            handleResize.clear();
            window.removeEventListener('resize', handleResize);
        };
    }, [ref]);

    return isWidthInRange(width, range);
};
