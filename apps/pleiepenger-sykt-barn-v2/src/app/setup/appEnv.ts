import { EnvKey, getCommonEnv, getMaybeEnv, getRequiredEnv } from '@sif/env';

import { AppEnv } from '../../../env.schema';

export const getAppEnv = (): AppEnv => {
    const commonEnv = getCommonEnv();
    return {
        ...commonEnv,
        PUBLIC_PATH: `${commonEnv.PUBLIC_PATH.replace(/\/$/, '')}/`,
        MOCK_DATE: getMaybeEnv('MOCK_DATE'),
        USE_MOCK_DATE: getMaybeEnv('USE_MOCK_DATE'),
        SIF_PUBLIC_INNSYN_URL: getRequiredEnv(EnvKey.SIF_PUBLIC_INNSYN_URL),
        SIF_PUBLIC_FEATURE_VIS_SPM_SLUTTET_I_PERIODE:
            getMaybeEnv('SIF_PUBLIC_FEATURE_VIS_SPM_SLUTTET_I_PERIODE') === 'on' ? 'on' : 'off',
        SIF_PUBLIC_FEATURE_NORMALARBEIDST_IKKE_FRILANSER:
            getMaybeEnv('SIF_PUBLIC_FEATURE_NORMALARBEIDST_IKKE_FRILANSER') === 'off' ? 'off' : 'on',
    };
};
