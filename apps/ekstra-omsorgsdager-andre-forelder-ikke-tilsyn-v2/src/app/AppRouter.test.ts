import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';

import AppRouter from './AppRouter';

vi.mock('./setup/appEnv', () => ({
    getAppEnv: () => ({
        PUBLIC_PATH: '/familie/sykdom-i-familien/soknad/ekstra-omsorgsdager-andre-forelder-ikke-tilsyn/',
    }),
}));
vi.mock('../demo/DemoAppRouter', () => ({ default: () => null }));
vi.mock('../demo/ScenarioHeader', () => ({ ScenarioHeader: () => null }));

afterEach(() => {
    globalThis.history.replaceState(null, '', '/');
});

describe('AppRouter', () => {
    it.each([
        ['', '/', 'velkommen'],
        ['/', '/', 'velkommen'],
        ['/soknad/barn', '/soknad/barn', 'barn'],
    ])('viser riktig side på rotadressen med suffiks "%s"', (suffix, route, content) => {
        globalThis.history.replaceState(
            null,
            '',
            `/familie/sykdom-i-familien/soknad/ekstra-omsorgsdager-andre-forelder-ikke-tilsyn${suffix}`,
        );

        const html = renderToStaticMarkup(
            createElement(AppRouter, {
                children: createElement(Routes, {
                    children: createElement(Route, { path: route, element: content }),
                }),
            }),
        );

        expect(html).toBe(content);
    });
});
