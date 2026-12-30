import { getCommonEnv, getK9SakInnsynEnv } from '@sif/env';

import { AppEnv } from '../../../env.schema';

export const normalizePublicPath = (publicPath: string): string => `${publicPath.replace(/\/$/, '')}/`;

export const getAppEnv = (): AppEnv => {
    const commonEnv = getCommonEnv();

    return {
        ...commonEnv,
        ...getK9SakInnsynEnv(),
        PUBLIC_PATH: normalizePublicPath(commonEnv.PUBLIC_PATH),
    };
};
