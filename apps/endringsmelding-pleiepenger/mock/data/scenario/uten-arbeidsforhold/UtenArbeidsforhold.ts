import { ScenarioData } from '..';
import søknadssak from '../en-arbeidsgiver-en-periode/sak-mock';
import søker from '../en-arbeidsgiver-en-periode/søker-mock';

const sak = søknadssak.map((item) => ({
    ...item,
    søknad: {
        ...item.søknad,
        ytelse: {
            ...item.søknad.ytelse,
            arbeidstid: {
                arbeidstakerList: [],
            },
        },
    },
}));

export const UtenArbeidsforhold: ScenarioData = {
    sak,
    arbeidsgiver: {
        organisasjoner: [],
        privateArbeidsgivere: null,
        frilansoppdrag: null,
    },
    søker,
};
