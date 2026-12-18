import { mockRegistrerteBarn, mockSøker } from '@sif/api/mock-data';
import { createISODate } from '@sif/utils';

import {
    AnnenForelderSituasjon,
    type AnnenForelderSituasjonSøknadsdata,
    type Søknadsdata,
} from '../../types/Soknadsdata';
import { SøknadStepId } from '../../types/SoknadStepId';
import { søknadsdataToSøknadDTO } from '../soknadsdataToSoknadDTO';

const grunnlagsdata: Søknadsdata = {
    harForståttRettigheterOgPlikter: true,
    [SøknadStepId.OM_ANNEN_FORELDER]: {
        søknadId: 'søknad-id',
        navn: 'Ola Nordmann',
        fnr: '01010112345',
    },
    [SøknadStepId.ANNEN_FORELDERS_SITUASJON]: {
        situasjon: AnnenForelderSituasjon.SYKDOM,
        situasjonBeskrivelse: 'Langvarig sykdom',
        periodeFraOgMed: createISODate('2026-01-01'),
        periodeTilOgMed: createISODate('2026-12-31'),
    },
    [SøknadStepId.OM_BARNA]: { andreBarn: [] },
};

describe('søknadsdata til søknad-DTO', () => {
    it('bygger hele payloaden med kjent sluttdato', () => {
        expect(
            søknadsdataToSøknadDTO({
                søker: mockSøker,
                registrerteBarn: mockRegistrerteBarn.slice(0, 1),
                søknadsdata: grunnlagsdata,
                språk: 'nb',
            }),
        ).toEqual({
            id: 'søknad-id',
            språk: 'nb',
            søkerNorskIdent: mockSøker.fødselsnummer,
            harForståttRettigheterOgPlikter: true,
            annenForelder: {
                navn: 'Ola Nordmann',
                fnr: '01010112345',
                situasjon: 'SYKDOM',
                situasjonBeskrivelse: 'Langvarig sykdom',
                periodeFraOgMed: createISODate('2026-01-01'),
                periodeTilOgMed: '2026-12-31',
            },
            barn: [
                {
                    navn: 'Alfa Testesen',
                    aktørId: mockRegistrerteBarn[0].aktørId,
                },
            ],
        });
    });

    it('mapper ukjent sluttdato og manuelt registrert barn', () => {
        const søknadsdata: Søknadsdata = {
            ...grunnlagsdata,
            [SøknadStepId.ANNEN_FORELDERS_SITUASJON]: {
                situasjon: AnnenForelderSituasjon.INNLAGT_I_HELSEINSTITUSJON,
                periodeFraOgMed: createISODate('2026-01-01'),
                periodeOver6Måneder: false,
            },
            [SøknadStepId.OM_BARNA]: {
                andreBarn: [{ id: 'barn-1', navn: 'Gamma Foster', fnr: '09847696068' }],
            },
        };

        const dto = søknadsdataToSøknadDTO({
            søker: mockSøker,
            registrerteBarn: [],
            søknadsdata,
            språk: 'nn',
        });

        expect(dto?.annenForelder).toEqual({
            navn: 'Ola Nordmann',
            fnr: '01010112345',
            situasjon: 'INNLAGT_I_HELSEINSTITUSJON',
            periodeFraOgMed: '2026-01-01',
            periodeOver6Måneder: false,
        });
        expect(dto?.barn).toEqual([{ navn: 'Gamma Foster', norskIdentifikator: '09847696068' }]);
    });

    it('returnerer undefined når et påkrevd steg mangler', () => {
        expect(
            søknadsdataToSøknadDTO({
                søker: mockSøker,
                registrerteBarn: mockRegistrerteBarn,
                søknadsdata: {
                    [SøknadStepId.OM_ANNEN_FORELDER]: grunnlagsdata[SøknadStepId.OM_ANNEN_FORELDER],
                },
                språk: 'nb',
            }),
        ).toBeUndefined();
    });

    it('returnerer undefined når søknaden ikke har noen barn', () => {
        expect(
            søknadsdataToSøknadDTO({
                søker: mockSøker,
                registrerteBarn: [],
                søknadsdata: grunnlagsdata,
                språk: 'nb',
            }),
        ).toBeUndefined();
    });

    it.each([
        [AnnenForelderSituasjon.FENGSEL, 'FENGSEL'],
        [AnnenForelderSituasjon.UTØVER_VERNEPLIKT, 'UTØVER_VERNEPLIKT'],
    ])('mapper %s med kjent sluttdato', (situasjon, forventetSituasjon) => {
        const situasjonsdata: AnnenForelderSituasjonSøknadsdata =
            situasjon === AnnenForelderSituasjon.FENGSEL
                ? {
                      situasjon: AnnenForelderSituasjon.FENGSEL,
                      periodeFraOgMed: createISODate('2026-02-01'),
                      periodeTilOgMed: createISODate('2026-08-01'),
                  }
                : {
                      situasjon: AnnenForelderSituasjon.UTØVER_VERNEPLIKT,
                      periodeFraOgMed: createISODate('2026-02-01'),
                      periodeTilOgMed: createISODate('2026-08-01'),
                  };
        const dto = søknadsdataToSøknadDTO({
            søker: mockSøker,
            registrerteBarn: mockRegistrerteBarn.slice(0, 1),
            søknadsdata: {
                ...grunnlagsdata,
                [SøknadStepId.ANNEN_FORELDERS_SITUASJON]: situasjonsdata,
            },
            språk: 'nb',
        });

        expect(dto?.annenForelder).toEqual({
            navn: 'Ola Nordmann',
            fnr: '01010112345',
            situasjon: forventetSituasjon,
            periodeFraOgMed: '2026-02-01',
            periodeTilOgMed: '2026-08-01',
        });
    });
});
