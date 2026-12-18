import { getScenarioMockData } from '../../data/scenario';
import { getHandlers } from '../handlers';

const storageKey = 'mellomlagring-endring-psb';

afterEach(() => {
    localStorage.clear();
});

describe('mellomlagring i mock-scenarioer', () => {
    it('starter Debug med mellomlagringen fra scenarioet når lageret er tømt', () => {
        localStorage.setItem('scenario', 'debug');
        localStorage.setItem(storageKey, '');

        getHandlers();

        expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual(getScenarioMockData('debug').mellomlagring);
    });

    it('beholder pågående mellomlagring i Debug', () => {
        localStorage.setItem('scenario', 'debug');
        const eksisterende = JSON.stringify({ søknadRoute: '/arbeidstid' });
        localStorage.setItem(storageKey, eksisterende);

        getHandlers();

        expect(localStorage.getItem(storageKey)).toBe(eksisterende);
    });

    it('legger ikke inn mellomlagring for andre scenarioer', () => {
        localStorage.setItem('scenario', 'en-arbeidsgiver-en-periode');

        getHandlers();

        expect(localStorage.getItem(storageKey)).toBeNull();
    });
});
