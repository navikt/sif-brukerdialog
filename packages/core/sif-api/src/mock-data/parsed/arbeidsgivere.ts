import { Arbeidsgivere } from '../../k9-brukerdialog-prosessering/arbeidsgivere/Arbeidsgivere';
import { frilansoppdragTankeverket } from '../entiteter/frilansoppdrag';
import { arbeidsgivansenAS } from '../entiteter/organisasjoner';

export const mockArbeidsgivere: Arbeidsgivere = {
    organisasjoner: [
        {
            ...arbeidsgivansenAS,
            ansattFom: arbeidsgivansenAS.ansattFom ? arbeidsgivansenAS.ansattFom : undefined,
            ansattTom: arbeidsgivansenAS.ansattTom ? arbeidsgivansenAS.ansattTom : undefined,
        },
    ],
    privateArbeidsgivere: [],
    frilansoppdrag: [],
};

export const mockArbeidsgivereMedFrilansoppdrag: Arbeidsgivere = {
    organisasjoner: [
        {
            ...arbeidsgivansenAS,
            ansattFom: arbeidsgivansenAS.ansattFom ? arbeidsgivansenAS.ansattFom : undefined,
            ansattTom: arbeidsgivansenAS.ansattTom ? arbeidsgivansenAS.ansattTom : undefined,
        },
    ],
    privateArbeidsgivere: [],
    frilansoppdrag: [frilansoppdragTankeverket],
};
