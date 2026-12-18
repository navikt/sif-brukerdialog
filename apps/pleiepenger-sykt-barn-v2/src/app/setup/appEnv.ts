import { EnvKey, getCommonEnv, getMaybeEnv, getRequiredEnv } from '@sif/env';

import { AppEnv } from '../../../env.schema';

export const getAppEnv = (): AppEnv => {
    const commonEnv = getCommonEnv();
    return {
        ...commonEnv,
        PUBLIC_PATH: `${commonEnv.PUBLIC_PATH.replace(/\/$/, '')}/`,
        SIF_PUBLIC_INNSYN_URL: getRequiredEnv(EnvKey.SIF_PUBLIC_INNSYN_URL),
        SIF_PUBLIC_FEATURE_NORMALARBEIDST_IKKE_FRILANSER:
            getMaybeEnv('SIF_PUBLIC_FEATURE_NORMALARBEIDST_IKKE_FRILANSER') === 'on' ? 'on' : 'off',
    };
};
