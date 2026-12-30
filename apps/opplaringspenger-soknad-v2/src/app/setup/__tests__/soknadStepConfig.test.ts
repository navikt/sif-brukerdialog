import { createISODuration } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import { ArbeidsgiverType, type Søknadsdata } from '../../types/Soknadsdata';
import { SøknadStepId } from '../../types/SoknadStepId';
import { erArbeidstidKomplett } from '../soknadStepConfig';

describe('erArbeidstidKomplett', () => {
    it('krever arbeidstid for en ny aktiv arbeidsgiver', () => {
        const søknadsdata: Søknadsdata = {
            [SøknadStepId.ARBEIDSSITUASJON]: {
                frilans: { type: 'erIkkeFrilanser' },
                selvstendig: { type: 'erIkkeSN' },
                opptjeningUtland: { type: 'harIkkeOpptjeningUtland' },
                utenlandskNæring: { type: 'harIkkeUtenlandskNæring' },
                arbeidsgivere: {
                    nyArbeidsgiver: {
                        erAnsattISøknadsperiode: true,
                        jobberNormaltTimer: createISODuration('PT37H30M'),
                        arbeidsgiver: {
                            id: 'nyArbeidsgiver',
                            type: ArbeidsgiverType.ORGANISASJON,
                            navn: 'Ny arbeidsgiver',
                            organisasjonsnummer: '987654321',
                        },
                    },
                },
            },
            [SøknadStepId.ARBEIDSTID]: {
                arbeidsgivere: {},
            },
        };

        expect(erArbeidstidKomplett(søknadsdata)).toBe(false);
    });
});
