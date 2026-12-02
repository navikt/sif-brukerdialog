import {
    durationToISODurationMedSekunder,
    ISODurationToDurationMedSekunder,
    summerDurations,
} from '../durationMedSekunderUtils';

describe('durationMedSekunderUtils', () => {
    it('leser sekunder fra ISO-varighet', () => {
        expect(ISODurationToDurationMedSekunder('PT7H27M36S')).toEqual({ hours: '7', minutes: '27', seconds: '36' });
    });
    it('leser ISO-varighet uten sekunder', () => {
        expect(ISODurationToDurationMedSekunder('PT7H30M')).toEqual({ hours: '7', minutes: '30' });
    });
    it('skriver ISO-varighet med sekunder', () => {
        expect(durationToISODurationMedSekunder({ hours: '7', minutes: '27', seconds: '36' })).toEqual('PT7H27M36S');
        expect(durationToISODurationMedSekunder({ hours: '7', minutes: '30' })).toEqual('PT7H30M0S');
    });
    it('summerer sekunder til hele minutter', () => {
        const dag = { hours: '7', minutes: '27', seconds: '36' };
        expect(summerDurations([dag, dag, dag, dag, dag, undefined])).toEqual({ hours: '37', minutes: '18' });
    });
});
