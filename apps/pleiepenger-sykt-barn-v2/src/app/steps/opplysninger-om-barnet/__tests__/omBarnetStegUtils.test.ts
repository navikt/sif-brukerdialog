import { createFormValuesToSøknadsdata } from '@app/utils/formValuesToSøknadsdata';
import { omBarnetToSøknadDTO } from '@app/utils/omBarnetToSoknadDTO';
import { RegistrertBarn } from '@sif/api/k9-brukerdialog-prosessering';
import { UploadedFile } from '@sif/rhf';
import { ANNET_BARN, PersistedVedlegg, toUploadedFile } from '@sif/soknad-forms';
import { dateToISODate } from '@sif/utils';
import { beforeAll, describe, expect, it } from 'vitest';

import { getDevAppSettings } from '../../../../../mock/devAppSettings';
import { SøknadStepId } from '../../../types/SoknadStepId';
import { toOmBarnetFormValues, toOmBarnetSøknadsdata } from '../omBarnetStegUtils';
import { OmBarnetFormValues } from '../types';

const barn: RegistrertBarn = {
    aktørId: 'barn-1',
    fornavn: 'Test',
    mellomnavn: 'Mellomnavn',
    etternavn: 'Barn',
    fødselsdato: dateToISODate('2020-01-01'),
};
const fødselsattest: PersistedVedlegg = {
    id: 'attest-1',
    name: 'fødselsattest.pdf',
    url: '/api/vedlegg/attest-1',
    backendUrl: 'https://api.example.test/vedlegg/attest-1',
    size: 100,
    type: 'application/pdf',
    lastModified: 0,
};
const annetBarn: OmBarnetFormValues = {
    barnetSøknadenGjelder: ANNET_BARN,
    barnetsNavn: 'Test Barn',
    barnetsFødselsnummer: '12345678901',
    relasjonTilBarnet: 'MOR',
};

beforeAll(() => {
    window.appSettings = {
        ...getDevAppSettings(),
        K9_BRUKERDIALOG_PROSESSERING_API_URL: 'https://api.example.test',
    };
});

describe('Opplysninger om barnet', () => {
    it('bruker oppslagsdata for registrert barn og ignorerer skjulte felt for annet barn', () => {
        const values = {
            ...annetBarn,
            barnetSøknadenGjelder: barn.aktørId,
            fødselsattest: [toUploadedFile(fødselsattest)],
        };
        const data = toOmBarnetSøknadsdata(values, [barn])!;

        expect(data).toEqual({ type: 'registrertBarn', registrertBarn: barn });
        expect(toOmBarnetSøknadsdata(toOmBarnetFormValues(data), [barn])).toEqual(data);
        expect(omBarnetToSøknadDTO(data)).toEqual({
            barn: { aktørId: 'barn-1', navn: 'Test Mellomnavn Barn', fødselsdato: '2020-01-01' },
            fødselsattestVedleggUrls: [],
        });
    });

    it('krever valg av et barn fra oppslaget når registrerte barn finnes', () => {
        expect(toOmBarnetSøknadsdata({}, [barn])).toBeUndefined();
        expect(toOmBarnetSøknadsdata({ ...annetBarn, barnetSøknadenGjelder: 'ukjent' }, [barn])).toBeUndefined();
    });

    it('mapper annet barn uten valgpanel når ingen registrerte barn finnes', () => {
        const data = toOmBarnetSøknadsdata(
            {
                ...annetBarn,
                barnetSøknadenGjelder: undefined,
                relasjonTilBarnetBeskrivelse: 'Skjult beskrivelse',
                årsakManglerIdentitetsnummer: 'NYFØDT',
                fødselsattest: [toUploadedFile(fødselsattest)],
            },
            [],
        )!;

        expect(data).toEqual({
            type: 'annetBarn',
            barnetsNavn: 'Test Barn',
            barnetsFødselsnummer: '12345678901',
            relasjonTilBarnet: 'MOR',
            relasjonTilBarnetBeskrivelse: undefined,
        });
        expect(toOmBarnetSøknadsdata(toOmBarnetFormValues(data), [])).toEqual(data);
        expect(omBarnetToSøknadDTO(data)).toEqual({
            barn: { navn: 'Test Barn', fødselsnummer: '12345678901' },
            barnRelasjon: 'MOR',
            barnRelasjonBeskrivelse: undefined,
            fødselsattestVedleggUrls: [],
        });
    });

    it('mapper barn uten fødselsnummer med relasjonsbeskrivelse og bare ferdig opplastede fødselsattester', () => {
        const uploaded = toUploadedFile(fødselsattest);
        const files: UploadedFile[] = [
            uploaded,
            { ...uploaded, uploaded: false, pending: true },
            { ...uploaded, error: true },
        ];
        const values: OmBarnetFormValues = {
            ...annetBarn,
            barnetHarIkkeFnr: true,
            barnetsFødselsdato: '2020-01-01',
            årsakManglerIdentitetsnummer: 'BARNET_BOR_I_UTLANDET',
            relasjonTilBarnet: 'ANNET',
            relasjonTilBarnetBeskrivelse: 'Jeg er besteforelder og er sammen med barnet på sykehuset.',
            fødselsattest: files,
        };
        const data = toOmBarnetSøknadsdata(values, [])!;

        expect(data).toEqual({
            type: 'annetBarnUtenFnr',
            barnetsNavn: 'Test Barn',
            barnetsFødselsdato: '2020-01-01',
            årsakManglerIdentitetsnummer: 'BARNET_BOR_I_UTLANDET',
            relasjonTilBarnet: 'ANNET',
            relasjonTilBarnetBeskrivelse: values.relasjonTilBarnetBeskrivelse,
            fødselsattest: [fødselsattest],
        });
        expect(toOmBarnetFormValues(data).fødselsattest).toEqual([uploaded]);
        expect(toOmBarnetSøknadsdata(toOmBarnetFormValues(data), [])).toEqual(data);
        expect(createFormValuesToSøknadsdata([])(SøknadStepId.OPPLYSNINGER_OM_BARNET, { ...values })).toEqual(data);
        expect(omBarnetToSøknadDTO(data)).toEqual({
            barn: {
                navn: 'Test Barn',
                fødselsdato: '2020-01-01',
                årsakManglerIdentitetsnummer: 'BARNET_BOR_I_UTLANDET',
            },
            barnRelasjon: 'ANNET',
            barnRelasjonBeskrivelse: values.relasjonTilBarnetBeskrivelse,
            fødselsattestVedleggUrls: ['https://api.example.test/vedlegg/attest-1'],
        });
    });

    it.each(['NYFØDT', 'ANNET'] as const)('utelater skjult fødselsattest når årsaken er %s', (årsak) => {
        const data = toOmBarnetSøknadsdata(
            {
                ...annetBarn,
                barnetHarIkkeFnr: true,
                barnetsFødselsdato: '2020-01-01',
                årsakManglerIdentitetsnummer: årsak,
                fødselsattest: [toUploadedFile(fødselsattest)],
            },
            [],
        )!;

        expect(omBarnetToSøknadDTO(data).fødselsattestVedleggUrls).toEqual([]);
    });

    it.each<OmBarnetFormValues>([
        {},
        { ...annetBarn, barnetsNavn: undefined },
        { ...annetBarn, barnetsFødselsnummer: undefined },
        { ...annetBarn, relasjonTilBarnet: 'ANNET' },
        { ...annetBarn, barnetHarIkkeFnr: true, barnetsFødselsdato: '2020-01-01' },
        { ...annetBarn, barnetHarIkkeFnr: true, årsakManglerIdentitetsnummer: 'NYFØDT' },
    ])('lager ikke søknadsdata av et ufullstendig skjema (%#)', (values) => {
        expect(toOmBarnetSøknadsdata(values, [])).toBeUndefined();
    });
});
