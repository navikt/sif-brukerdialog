import { AxiosError, HttpStatusCode, isAxiosError } from 'axios';
import type { NextApiRequest, NextApiResponse } from 'next';
import { ZodError } from 'zod';

import { withAuthenticatedApi } from '../../auth/withAuthentication';
import { InnsynsdataDto } from '../../server/dto-schemas/innsynsdataDtoSchema';
import { fetchSakerMetadata } from '../../server/fetchers/fetchSakerMetadata';
import { fetchSøker } from '../../server/fetchers/fetchSøker';
import { getLogger } from '../../utils/getLogger';

const getErrorDetails = (err: unknown) => {
    if (isAxiosError(err)) {
        const status = err.response?.status;
        if (typeof status === 'number') {
            return { errorType: 'upstream_http', upstreamStatus: status };
        }

        switch (err.code) {
            case AxiosError.ECONNABORTED:
            case AxiosError.ETIMEDOUT:
                return { errorType: 'timeout' };
            case AxiosError.ERR_NETWORK:
            case 'ECONNREFUSED':
            case 'ECONNRESET':
            case 'ENOTFOUND':
            case 'EAI_AGAIN':
                return { errorType: 'network' };
            default:
                return { errorType: 'axios_error' };
        }
    }

    return { errorType: err instanceof ZodError ? 'invalid_response' : 'unknown' };
};

async function handler(req: NextApiRequest, res: NextApiResponse) {
    const logger = getLogger(req).withContext({ operation: 'innsynsdata' });
    let step = 'fetchSøker';

    try {
        const unparsed = req.query.unparsed === 'true';

        const søker = await fetchSøker(req, unparsed);
        step = 'fetchSakerMetadata';
        const sakerMetadata = await fetchSakerMetadata(req, unparsed);

        step = 'buildResponse';
        logger.info('Innsynsdata hentet', { antallSaker: sakerMetadata.length });

        const innsynsdata: InnsynsdataDto = {
            søker,
            sakerMetadata,
            harSak: sakerMetadata.length > 0,
        };
        return res.json(innsynsdata);
    } catch (err) {
        const details = { step, ...getErrorDetails(err) };
        if (
            details.upstreamStatus === HttpStatusCode.Forbidden ||
            details.upstreamStatus === HttpStatusCode.UnavailableForLegalReasons
        ) {
            logger.warn('403 ikke tilgang', details);
            return res.status(403).json({ error: 'Ikke tilgang' });
        }
        logger.error('Hent innsynsdata feilet', details);
        return res.status(500).json({ error: 'Kunne ikke hente innsynsdata' });
    }
}

export default withAuthenticatedApi(handler);
