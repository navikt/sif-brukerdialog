import { getCommonEnv, getK9SakInnsynEnv } from '@sif/env';

import { AppEnv } from '../../../env.schema';

export const getAppEnv = (): AppEnv => {
    const commonEnv = getCommonEnv();

    return {
        ...commonEnv,
        PUBLIC_PATH: `${commonEnv.PUBLIC_PATH.replace(/\/$/, '')}/`,
        ...getK9SakInnsynEnv(),
    };
};

export const appEnv = getAppEnv();
