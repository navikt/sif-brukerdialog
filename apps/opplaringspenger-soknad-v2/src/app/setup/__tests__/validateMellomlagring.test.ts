import type { MellomlagringBlob } from '@sif/soknad-app';
import { describe, expect, it } from 'vitest';

import { SøknadStepId } from '../../types/SoknadStepId';
import { validateMellomlagring } from '../validateMellomlagring';

const lagBlob = (kurs?: { kursholder: string; institusjonUuid?: string }): MellomlagringBlob => ({
    versjon: 2,
    resumeStepId: SøknadStepId.ARBEIDSSITUASJON,
    søknadsdata: kurs ? { [SøknadStepId.KURS]: kurs } : {},
});

const institusjoner = [{ uuid: 'ahus-id' }];

describe('validateMellomlagring', () => {
    it('beholder mellomlagringen når valgt institusjon fortsatt finnes', () => {
        const blob = lagBlob({ kursholder: 'Ahus', institusjonUuid: 'ahus-id' });
        expect(validateMellomlagring(blob, institusjoner)).toBe(blob);
    });

    it('forkaster mellomlagringen når valgt institusjon ikke finnes lenger', () => {
        const blob = lagBlob({ kursholder: 'Nedlagt', institusjonUuid: 'nedlagt-id' });
        expect(validateMellomlagring(blob, institusjoner)).toBeNull();
    });

    it('beholder mellomlagringen når kursholder er fritekst eller kurssteget ikke er fylt ut', () => {
        const fritekst = lagBlob({ kursholder: 'Annet sted' });
        const utenKurs = lagBlob();
        expect(validateMellomlagring(fritekst, institusjoner)).toBe(fritekst);
        expect(validateMellomlagring(utenKurs, institusjoner)).toBe(utenKurs);
    });
});
