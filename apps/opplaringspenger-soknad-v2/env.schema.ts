import { commonEnvSchema, k9SakInnsynEnvSchema } from '@sif/env';
import { z } from 'zod';

export const appEnvSchema = commonEnvSchema.extend(k9SakInnsynEnvSchema.shape).extend({
    SIF_PUBLIC_SKIP_ORGNUM_VALIDATION: z.string().optional(),
});

export type AppEnv = ReturnType<(typeof appEnvSchema)['parse']>;
