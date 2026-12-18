import { getCommonEnv } from '@sif/env';

import { AppEnv } from '../../../env.schema';

export const normalizePublicPath = (publicPath: string): string => `${publicPath.replace(/\/$/, '')}/`;

export const getAppEnv = (): AppEnv => {
    const commonEnv = getCommonEnv();

    return { ...commonEnv, PUBLIC_PATH: normalizePublicPath(commonEnv.PUBLIC_PATH) };
};
