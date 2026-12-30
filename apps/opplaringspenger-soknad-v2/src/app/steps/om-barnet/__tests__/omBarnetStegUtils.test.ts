import type { RegistrertBarn } from '@sif/api/k9-brukerdialog-prosessering';
import type { UploadedFile } from '@sif/rhf';
import { ANNET_BARN, type PersistedVedlegg, toUploadedFile } from '@sif/soknad-forms';
import type { ISODate } from '@sif/utils';
import { vi } from 'vitest';

import { toOmBarnetFormValues, toOmBarnetSøknadsdata } from '../omBarnetStegUtils';
import type { OmBarnetFormValues } from '../types';

vi.mock('@sif/api/k9-brukerdialog-prosessering', () => ({
    getVedleggApiUrl: (id: string) => `https://api.example.test/vedlegg/${id}`,
}));

const registrertBarn: RegistrertBarn = {
    aktørId: 'barn-1',
    fornavn: 'Test',
    etternavn: 'Barn',
    fødselsdato: '2020-01-01' as ISODate,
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
    barnetsFødselsdato: '2020-01-01',
    barnetsFødselsnummer: '12345678901',
    relasjonTilBarnet: 'MOR',
};

describe('Om barnet mapping', () => {
    it('bruker registrert barn og ignorerer skjulte opplysninger', () => {
        const values = {
            ...annetBarn,
            barnetSøknadenGjelder: registrertBarn.aktørId,
            fødselsattest: [toUploadedFile(fødselsattest)],
        };

        const søknadsdata = toOmBarnetSøknadsdata(values, [registrertBarn]);

        expect(søknadsdata).toEqual({
            type: 'registrerteBarn',
            registrertBarn,
        });
        expect(toOmBarnetSøknadsdata(toOmBarnetFormValues(søknadsdata), [registrertBarn])).toEqual(søknadsdata);
    });

    it('mapper et annet barn med fødselsnummer og fødselsdato', () => {
        const søknadsdata = toOmBarnetSøknadsdata(
            {
                ...annetBarn,
                årsakManglerIdentitetsnummer: 'BARNET_BOR_I_UTLANDET',
                fødselsattest: [toUploadedFile(fødselsattest)],
            },
            [registrertBarn],
        );

        expect(søknadsdata).toEqual({
            type: 'annetBarn',
            barnetsNavn: 'Test Barn',
            barnetsFødselsdato: '2020-01-01',
            barnetsFødselsnummer: '12345678901',
            relasjonTilBarnet: 'MOR',
            relasjonTilBarnetBeskrivelse: undefined,
        });
        expect(toOmBarnetFormValues(søknadsdata)).toMatchObject({
            barnetSøknadenGjelder: ANNET_BARN,
            barnetHarIkkeFnr: false,
            barnetsFødselsnummer: '12345678901',
            barnetsFødselsdato: '2020-01-01',
        });
        expect(toOmBarnetFormValues(søknadsdata)).not.toHaveProperty('årsakManglerIdentitetsnummer');
        expect(toOmBarnetFormValues(søknadsdata)).not.toHaveProperty('fødselsattest');
    });

    it('mapper barn uten fødselsnummer med relasjonsbeskrivelse og ferdig opplastede fødselsattester', () => {
        const opplastetVedlegg = toUploadedFile(fødselsattest);
        const filer: UploadedFile[] = [
            opplastetVedlegg,
            { ...opplastetVedlegg, pending: true, uploaded: false },
            { ...opplastetVedlegg, error: true },
        ];
        const values: OmBarnetFormValues = {
            ...annetBarn,
            barnetHarIkkeFnr: true,
            barnetsFødselsnummer: undefined,
            årsakManglerIdentitetsnummer: 'BARNET_BOR_I_UTLANDET',
            relasjonTilBarnet: 'ANNET',
            relasjonTilBarnetBeskrivelse: 'Besteforelder som tar seg av barnet.',
            fødselsattest: filer,
        };

        const søknadsdata = toOmBarnetSøknadsdata(values, []);

        expect(søknadsdata).toEqual({
            type: 'annetBarnUtenFnr',
            barnetsNavn: 'Test Barn',
            barnetsFødselsdato: '2020-01-01',
            årsakManglerIdentitetsnummer: 'BARNET_BOR_I_UTLANDET',
            relasjonTilBarnet: 'ANNET',
            relasjonTilBarnetBeskrivelse: 'Besteforelder som tar seg av barnet.',
            fødselsattest: [fødselsattest],
        });
        expect(toOmBarnetFormValues(søknadsdata).fødselsattest).toEqual([opplastetVedlegg]);
        expect(toOmBarnetSøknadsdata(toOmBarnetFormValues(søknadsdata), [])).toEqual(søknadsdata);
    });

    it.each(['NYFØDT', 'ANNET'] as const)('utelater fødselsattest når årsaken er %s', (årsak) => {
        const søknadsdata = toOmBarnetSøknadsdata(
            {
                ...annetBarn,
                barnetHarIkkeFnr: true,
                barnetsFødselsnummer: undefined,
                årsakManglerIdentitetsnummer: årsak,
                fødselsattest: [toUploadedFile(fødselsattest)],
            },
            [],
        );

        expect(søknadsdata?.type).toBe('annetBarnUtenFnr');
        expect(søknadsdata?.type === 'annetBarnUtenFnr' ? søknadsdata.fødselsattest : undefined).toEqual([]);
    });

    describe('returnerer ikke søknadsdata for et ufullstendig skjema', () => {
        it('når skjemaet er tomt', () => {
            expect(toOmBarnetSøknadsdata({}, [registrertBarn])).toBeUndefined();
        });

        it('når annet barn mangler fødselsnummer', () => {
            const values = { ...annetBarn, barnetsFødselsnummer: undefined };
            expect(toOmBarnetSøknadsdata(values, [registrertBarn])).toBeUndefined();
        });

        it('når barnet ikke har fødselsnummer og årsaken mangler', () => {
            const values = { ...annetBarn, barnetHarIkkeFnr: true, barnetsFødselsnummer: undefined };
            expect(toOmBarnetSøknadsdata(values, [])).toBeUndefined();
        });
    });
});
