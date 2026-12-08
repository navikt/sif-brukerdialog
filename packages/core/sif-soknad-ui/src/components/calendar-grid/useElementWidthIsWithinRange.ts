import { RefObject, useLayoutEffect, useState } from 'react';

interface Range {
    min: number;
    max: number;
}

const isWidthInRange = (width: number | undefined, range: Range) =>
    width ? width <= range.max && width >= range.min : false;

export const useElementWidthIsWithinRange = (ref: RefObject<HTMLElement | null>, range: Range) => {
    const [width, setWidth] = useState<number>();

    useLayoutEffect(() => {
        const element = ref.current;
        if (!element) {
            return;
        }

        const updateWidth = () => setWidth(element.getBoundingClientRect().width);
        updateWidth();

        const observer = new ResizeObserver(updateWidth);
        observer.observe(element);

        return () => observer.disconnect();
    }, [ref]);

    return isWidthInRange(width, range);
};
