import { useUxSignalsLoader, UxSignalsPanel } from '@sif/surveys';

export const UXArbeidstidTilFravær = () => {
    useUxSignalsLoader(true);

    if (import.meta.env.IS_PLAYWRIGHT) {
        return null;
    }

    return <UxSignalsPanel panelId="t7e75vzq0" />;
};
