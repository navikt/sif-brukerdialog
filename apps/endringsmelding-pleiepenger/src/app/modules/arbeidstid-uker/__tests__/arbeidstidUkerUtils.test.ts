import { DurationMedSekunder } from '@app/types';

import { erArbeidstidUkeItemEndret } from '../arbeidstidUkerUtils';
import { ArbeidstidUkerItem } from '../types/ArbeidstidUkerItem';

const getUke = (endretFaktisk: DurationMedSekunder): ArbeidstidUkerItem => ({
    id: '2024-01-01/2024-01-05',
    kanEndres: true,
    kanVelges: true,
    isoDateRange: '2024-01-01/2024-01-05',
    periode: {
        from: new Date('2024-01-01'),
        to: new Date('2024-01-05'),
    },
    antallDagerMedArbeidstid: 5,
    erKortUke: false,
    opprinnelig: {
        faktisk: { hours: '22', minutes: '22', seconds: '48' },
        normalt: { hours: '37', minutes: '30' },
    },
    endret: {
        faktisk: endretFaktisk,
    },
});

describe('erArbeidstidUkeItemEndret', () => {
    it('regner ikke endring under ett minutt som endring', () => {
        expect(erArbeidstidUkeItemEndret(getUke({ hours: '22', minutes: '22' }))).toBe(false);
    });

    it('regner endring når det synlige minutt-tallet er ulikt', () => {
        expect(erArbeidstidUkeItemEndret(getUke({ hours: '22', minutes: '23' }))).toBe(true);
    });

    it('regner endring når minutt-tallet skiller seg', () => {
        expect(erArbeidstidUkeItemEndret(getUke({ hours: '22', minutes: '24' }))).toBe(true);
    });
});
