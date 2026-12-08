import { act, createElement } from 'react';
import { createRoot, Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useElementWidthIsWithinRange } from './useElementWidthIsWithinRange';

describe('useElementWidthIsWithinRange', () => {
    let container: HTMLDivElement;
    let root: Root;
    let width: number;
    let notifyResize: () => void;
    const disconnect = vi.fn();

    beforeEach(() => {
        container = document.createElement('div');
        document.body.appendChild(container);
        root = createRoot(container);
        width = 0;
        disconnect.mockClear();
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal(
            'ResizeObserver',
            class {
                constructor(callback: () => void) {
                    notifyResize = callback;
                }
                observe() {}
                disconnect = disconnect;
            },
        );
        vi.spyOn(container, 'getBoundingClientRect').mockImplementation(() => new DOMRect(0, 0, width, 100));
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    const renderWidthIndicator = () => {
        const ref = { current: container };
        const WidthIndicator = () => String(useElementWidthIsWithinRange(ref, { min: 0, max: 500 }));
        act(() => root.render(createElement(WidthIndicator)));
    };

    it('måler bredden ved montering og avslutter observasjonen ved avmontering', () => {
        width = 400;
        renderWidthIndicator();
        expect(container.textContent).toBe('true');

        act(() => root.unmount());
        expect(disconnect).toHaveBeenCalledOnce();
    });

    it('oppdaterer når et skjult element vises og bredden senere endres uten vindusendring', () => {
        renderWidthIndicator();
        expect(container.textContent).toBe('false');

        act(() => {
            width = 400;
            notifyResize();
        });
        expect(container.textContent).toBe('true');

        act(() => {
            width = 700;
            notifyResize();
        });
        expect(container.textContent).toBe('false');
    });
});
