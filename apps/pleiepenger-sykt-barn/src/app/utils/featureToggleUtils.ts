import { appEnv } from '../env/appEnv';

export interface FeatureToggles {
    visNormalarbeidstidForIkkeFrilanser: boolean; // Hvis frilanser har frilansoppdrag men svarer nei på alt under frilans og arbeidssituasjon
}

export const getFeatureToggles = (): FeatureToggles => ({
    visNormalarbeidstidForIkkeFrilanser: appEnv.SIF_PUBLIC_FEATURE_NORMALARBEIDST_IKKE_FRILANSER === 'on',
});
