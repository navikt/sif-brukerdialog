import { createSøknadAppStore } from '@sif/soknad-app';
import { matchPath } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { SøknadStepId } from '../../types/SoknadStepId';
import { formValuesToSøknadsdata } from '../../utils/formValuesToSøknadsdata';
import { MELLOMLAGRING_VERSJON } from '../constants';
import { søknadStepConfig, søknadStepOrder } from '../soknadStepConfig';

const createStore = () => createSøknadAppStore({ config: søknadStepConfig, stepOrder: søknadStepOrder });

describe('Klikkbar søknadsflyt', () => {
    it('lar tomme skjemaer føre gjennom alle åtte steg til oppsummering uten å sende inn', () => {
        const store = createStore();
        store.getState().init(null);

        const routes: Array<string | undefined> = [];
        for (const stepId of søknadStepOrder.slice(0, -1)) {
            const data = formValuesToSøknadsdata(stepId, {});
            expect(data).toBeDefined();
            routes.push(store.getState().commitState(stepId, data).newRoute);
        }

        expect(routes).toEqual([
            'tidsrom',
            'arbeidssituasjon',
            'arbeidstid',
            'omsorgstilbud',
            'nattevak-og-beredskap',
            'medlemskap',
            'legeerklaering',
            'oppsummering',
        ]);
        expect(store.getState().includedSteps.filter((step) => step.completed)).toHaveLength(8);
        expect(store.getState().resumeStepId).toBe(SøknadStepId.OPPSUMMERING);
        expect(store.getState().søknadSendt).toBe(false);
    });

    it('lar ruteguarden gjenkjenne nettleserens URL for nattevåk og beredskap', () => {
        const path = `/soknad/${søknadStepConfig[SøknadStepId.NATTEVÅK_OG_BEREDSKAP].route}`;
        const pathname = new URL(path, 'http://localhost').pathname;

        expect(matchPath({ path, end: false }, pathname)).not.toBeNull();
    });

    it('gjenopptar skallet på neste steg med tidligere steg fullført', () => {
        const store = createStore();
        store.getState().init({
            versjon: MELLOMLAGRING_VERSJON,
            resumeStepId: SøknadStepId.TIDSROM,
            søknadsdata: { [SøknadStepId.OPPLYSNINGER_OM_BARNET]: {} },
        });

        expect(store.getState().includedSteps[0].completed).toBe(true);
        expect(
            store.getState().commitState(SøknadStepId.TIDSROM, formValuesToSøknadsdata(SøknadStepId.TIDSROM, {})),
        ).toEqual({
            newResumeStepId: SøknadStepId.ARBEIDSSITUASJON,
            newRoute: 'arbeidssituasjon',
        });
    });
});
