import { commonEnvSchema } from '@sif/env';

export const appEnvSchema = commonEnvSchema;

export type AppEnv = ReturnType<(typeof appEnvSchema)['parse']>;
