import { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { describe, expect, it } from 'vitest';

import { harArbeidsgivereMedFravær } from '../kvitteringUtils';

const medArbeidsgivere = (arbeidsgivere: Array<{ timerPerUke?: number; erAnsatt?: boolean }>): Søknadsdata =>
    ({
        [SøknadStepId.ARBEIDSSITUASJON]: {
            arbeidsgivere: arbeidsgivere.map((a, i) => ({
                id: `${i}`,
                navn: 'AG',
                organisasjonsnummer: '1',
                erAnsatt: true,
                ...a,
            })),
        },
    }) as Søknadsdata;

describe('harArbeidsgivereMedFravær', () => {
    it('er false uten arbeidssituasjon', () => {
        expect(harArbeidsgivereMedFravær({})).toBe(false);
    });
    it('er true når en arbeidsgiver har arbeidsforhold i perioden', () => {
        expect(harArbeidsgivereMedFravær(medArbeidsgivere([{}, { timerPerUke: 37.5 }]))).toBe(true);
    });
    it('er true også for tidligere ansatte med normalarbeidstid, som i v1', () => {
        expect(harArbeidsgivereMedFravær(medArbeidsgivere([{ timerPerUke: 37.5, erAnsatt: false }]))).toBe(true);
    });
    it('er false uten normalarbeidstid', () => {
        expect(harArbeidsgivereMedFravær(medArbeidsgivere([{}]))).toBe(false);
    });
});
