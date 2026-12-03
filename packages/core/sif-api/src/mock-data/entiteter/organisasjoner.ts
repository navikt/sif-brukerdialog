import { OrganisasjonDto } from '@sif/k9-brukerdialog-prosessering-api';
import { ISODate } from '@sif/utils';

type OrganisasjonEntitet = Omit<OrganisasjonDto, 'ansattFom' | 'ansattTom'> & {
    ansattFom: ISODate;
    ansattTom?: ISODate;
};

export const norskBedriftAS: OrganisasjonEntitet = {
    organisasjonsnummer: '947064649',
    navn: 'NORSKE TANKER AS',
    ansattFom: '2003-01-16' as ISODate,
    ansattTom: undefined,
};

export const arbeidsgivansenAS: OrganisasjonEntitet = {
    organisasjonsnummer: '123456789',
    navn: 'SNILL TORPEDO',
    ansattFom: '2020-01-01' as ISODate,
    ansattTom: undefined,
};

export const vingeFlyfly: OrganisasjonEntitet = {
    organisasjonsnummer: '947064640',
    navn: 'VINGE FLYAWAY',
    ansattFom: '2008-10-01' as ISODate,
    ansattTom: undefined,
};
