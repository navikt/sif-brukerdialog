import { FrilansoppdragDto } from '@sif/k9-brukerdialog-prosessering-api';
import { ISODate } from '@sif/utils';

type FrilansoppdragEntitet = Omit<FrilansoppdragDto, 'ansattFom' | 'ansattTom'> & {
    ansattFom: ISODate;
    ansattTom?: ISODate;
};

export const frilansoppdragTankeverket: FrilansoppdragEntitet = {
    type: 'STYREMEDLEM',
    organisasjonsnummer: '123123123',
    navn: 'TANKEVERKET',
    ansattFom: '2003-01-16' as ISODate,
    ansattTom: undefined,
};
