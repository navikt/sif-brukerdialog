import { describe, expect, it, vi } from 'vitest';

const { hentBarnMock } = vi.hoisted(() => ({ hentBarnMock: vi.fn() }));

vi.mock('@sif/k9-brukerdialog-prosessering-api', async (importOriginal) => {
    const original = await importOriginal<typeof import('@sif/k9-brukerdialog-prosessering-api')>();
    return {
        ...original,
        BarnController: { ...original.BarnController, hentBarn: hentBarnMock },
    };
});

import { hentRegistrerteBarn } from '../registrerteBarnApi';

const barn = {
    aktørId: 'barn-1',
    fornavn: 'Test Mellomnavn',
    etternavn: 'Barn',
    fødselsdato: '2020-01-01',
};
const tvetydigBarn = { ...barn, aktørId: 'barn-2', fornavn: 'Test', mellomnavn: 'Mellomnavn' };
const entydigBarn = { ...barn, aktørId: 'barn-3', fødselsdato: '2020-01-02' };
const alleBarn = [barn, tvetydigBarn, entydigBarn];

describe('hentRegistrerteBarn', () => {
    it('beholder alle registrerte barn som standard', async () => {
        hentBarnMock.mockResolvedValueOnce({ data: { barn: alleBarn } });

        await expect(hentRegistrerteBarn()).resolves.toEqual(alleBarn);
    });

    it('fjerner barn med samme visningsnavn og fødselsdato når filtrering er valgt', async () => {
        hentBarnMock.mockResolvedValueOnce({ data: { barn: alleBarn } });

        await expect(hentRegistrerteBarn({ fjernTvetydigeBarn: true })).resolves.toEqual([entydigBarn]);
    });
});
