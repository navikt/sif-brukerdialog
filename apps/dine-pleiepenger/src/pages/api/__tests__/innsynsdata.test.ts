import { AxiosError } from 'axios';
import type { NextApiRequest, NextApiResponse } from 'next';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ZodError } from 'zod';

import { fetchSakerMetadata } from '../../../server/fetchers/fetchSakerMetadata';
import { fetchSøker } from '../../../server/fetchers/fetchSøker';
import handler from '../innsynsdata.api';

const logger = vi.hoisted(() => ({ error: vi.fn(), warn: vi.fn() }));

vi.mock('../../../auth/withAuthentication', () => ({
    withAuthenticatedApi: (apiHandler: unknown) => apiHandler,
}));
vi.mock('../../../utils/getLogger', () => ({
    getLogger: () => ({ withContext: () => logger }),
}));
vi.mock('../../../server/fetchers/fetchSøker', () => ({ fetchSøker: vi.fn() }));
vi.mock('../../../server/fetchers/fetchSakerMetadata', () => ({ fetchSakerMetadata: vi.fn() }));

const hentInnsynsdata = async () => {
    const res = {} as NextApiResponse;
    res.status = vi.fn().mockReturnValue(res);
    res.json = vi.fn();
    await handler({ query: {} } as NextApiRequest, res);
    return res;
};

describe('Feillogging for innsynsdata', () => {
    beforeEach(() => {
        vi.resetAllMocks();
    });

    it('logger HTTP-status uten å ta med feilmelding eller responsinnhold', async () => {
        vi.mocked(fetchSøker).mockRejectedValue(
            Object.assign(new AxiosError('Intern feilmelding'), {
                response: { status: 503, data: { detail: 'Responsinnhold' } },
            }),
        );

        const res = await hentInnsynsdata();

        expect(logger.error).toHaveBeenCalledExactlyOnceWith('Hent innsynsdata feilet', {
            step: 'fetchSøker',
            errorType: 'upstream_http',
            upstreamStatus: 503,
        });
        expect(res.status).toHaveBeenCalledWith(500);
    });

    it.each([403, 451])('logger status %i fra backend som advarsel og svarer 403', async (status) => {
        vi.mocked(fetchSakerMetadata).mockRejectedValue(Object.assign(new AxiosError(), { response: { status } }));

        const res = await hentInnsynsdata();

        expect(logger.warn).toHaveBeenCalledExactlyOnceWith('403 ikke tilgang', {
            step: 'fetchSakerMetadata',
            errorType: 'upstream_http',
            upstreamStatus: status,
        });
        expect(logger.error).not.toHaveBeenCalled();
        expect(res.status).toHaveBeenCalledWith(403);
    });

    it.each([
        ['timeout', new AxiosError('Tidsavbrudd', AxiosError.ETIMEDOUT)],
        ['network', new AxiosError('Tilkobling brutt', 'ECONNRESET')],
        ['invalid_response', new ZodError([{ code: 'custom', path: ['testfelt'], message: 'Valideringsdetaljer' }])],
        ['unknown', new Error('Intern feilmelding')],
    ])('logger bare steg og kategori for %s uten HTTP-status', async (errorType, error) => {
        vi.mocked(fetchSøker).mockRejectedValue(error);

        await hentInnsynsdata();

        expect(logger.error).toHaveBeenCalledExactlyOnceWith('Hent innsynsdata feilet', {
            step: 'fetchSøker',
            errorType,
        });
    });
});
