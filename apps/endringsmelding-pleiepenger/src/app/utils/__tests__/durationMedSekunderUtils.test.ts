import {
    durationToISODurationMedSekunder,
    ISODurationToDurationMedSekunder,
    summerDurations,
} from '../durationMedSekunderUtils';

describe('durationMedSekunderUtils', () => {
    it('leser sekunder fra ISO-varighet', () => {
        expect(ISODurationToDurationMedSekunder('PT7H27M36S')).toEqual({ hours: '7', minutes: '27', seconds: '36' });
        expect(ISODurationToDurationMedSekunder('PT7H27M36.5S')).toEqual({
            hours: '7',
            minutes: '27',
            seconds: '36.5',
        });
        expect(ISODurationToDurationMedSekunder('PT7H27M0.123456789S')).toEqual({
            hours: '7',
            minutes: '27',
            seconds: '0.123456789',
        });
    });
    it('leser ISO-varighet uten sekunder', () => {
        expect(ISODurationToDurationMedSekunder('PT7H30M')).toEqual({ hours: '7', minutes: '30' });
    });
    it('skriver ISO-varighet med sekunder', () => {
        expect(durationToISODurationMedSekunder({ hours: '7', minutes: '27', seconds: '36' })).toEqual('PT7H27M36S');
        expect(durationToISODurationMedSekunder({ hours: '7', minutes: '27', seconds: '36.5' })).toEqual(
            'PT7H27M36.5S',
        );
        expect(durationToISODurationMedSekunder({ hours: '7', minutes: '27', seconds: '0.123456789' })).toEqual(
            'PT7H27M0.123456789S',
        );
        expect(durationToISODurationMedSekunder({ hours: '7', minutes: '30' })).toEqual('PT7H30M0S');
    });
    it('summerer sekunder til hele minutter', () => {
        const dag = { hours: '7', minutes: '27', seconds: '36' };
        expect(summerDurations([dag, dag, dag, dag, dag, undefined])).toEqual({ hours: '37', minutes: '18' });
    });
    it('bevarer brøkdelssekunder ved summering', () => {
        const dag = { hours: '7', minutes: '27', seconds: '36.5' };
        expect(summerDurations([dag])).toEqual({ hours: '7', minutes: '27', seconds: '36.5' });
    });
    it('overfører til neste minutt når sekunder rundes opp til 60', () => {
        expect(durationToISODurationMedSekunder({ hours: '7', minutes: '27', seconds: '59.9999999999' })).toEqual(
            'PT7H28M0S',
        );
    });
});
