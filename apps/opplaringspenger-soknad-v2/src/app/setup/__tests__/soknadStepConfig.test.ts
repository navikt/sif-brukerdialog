import { describe, expect, it } from 'vitest';

import { ArbeidsgiverType, type Søknadsdata } from '../../types/Soknadsdata';
import { SøknadStepId } from '../../types/SoknadStepId';
import { erArbeidstidKomplett } from '../soknadStepConfig';

describe('erArbeidstidKomplett', () => {
    it('krever arbeidstid for en ny aktiv arbeidsgiver', () => {
        const søknadsdata: Søknadsdata = {
            [SøknadStepId.ARBEIDSSITUASJON]: {
                frilans: { type: 'erIkkeFrilanser', erFrilanser: false },
                selvstendig: { type: 'erIkkeSN', erSelvstendigNæringsdrivende: false },
                opptjeningUtland: { type: 'harIkkeOpptjeningUtland' },
                utenlandskNæring: { type: 'harIkkeUtenlandskNæring' },
                arbeidsgivere: {
                    nyArbeidsgiver: {
                        type: 'pågående',
                        erAnsattISøknadsperiode: true,
                        jobberNormaltTimer: 37.5,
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
