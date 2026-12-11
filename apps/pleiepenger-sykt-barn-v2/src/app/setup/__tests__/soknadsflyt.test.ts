import { RegistrertBarn } from '@sif/api/k9-brukerdialog-prosessering';
import { YesOrNo } from '@sif/rhf';
import { createSøknadAppStore } from '@sif/soknad-app';
import { dateToISODate } from '@sif/utils';
import { matchPath } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { SøknadStepId } from '../../types/SoknadStepId';
import { createFormValuesToSøknadsdata } from '../../utils/formValuesToSøknadsdata';
import { MELLOMLAGRING_VERSJON } from '../constants';
import { søknadStepConfig, søknadStepOrder } from '../soknadStepConfig';

const createStore = () => createSøknadAppStore({ config: søknadStepConfig, stepOrder: søknadStepOrder });
const barn: RegistrertBarn = {
    aktørId: 'barn-1',
    fornavn: 'Test',
    etternavn: 'Barn',
    fødselsdato: dateToISODate('2020-01-01'),
};
const formValuesToSøknadsdata = createFormValuesToSøknadsdata([barn]);

describe('Klikkbar søknadsflyt', () => {
    it('lar valg av barn og tomme øvrige steg føre til oppsummering uten å sende inn', () => {
        const store = createStore();
        store.getState().init(null);

        const routes: Array<string | undefined> = [];
        for (const stepId of søknadStepOrder.slice(0, -1)) {
            if (
                stepId === SøknadStepId.ARBEIDSTID ||
                (stepId === SøknadStepId.NATTEVÅK_OG_BEREDSKAP &&
                    !søknadStepConfig[stepId].isIncluded?.(store.getState().søknadsdata))
            ) {
                continue;
            }
            const values =
                stepId === SøknadStepId.ARBEIDSSITUASJON
                    ? {
                          ansatt_arbeidsforhold: [],
                          frilans: { harHattInntektSomFrilanser: YesOrNo.NO },
                          selvstendig: { harHattInntektSomSN: YesOrNo.NO },
                          omsorgsstønad: { mottarOmsorgsstønad: YesOrNo.NO },
                          fosterhjemsgodtgjørelse: { mottarFosterhjemsgodtgjørelse: YesOrNo.NO },
                          harOpptjeningUtland: YesOrNo.NO,
                          harUtenlandskNæring: YesOrNo.NO,
                          harVærtEllerErVernepliktig: YesOrNo.NO,
                      }
                    : stepId === SøknadStepId.SOKNADSPERIODE
                      ? {
                            periodeFra: '2026-06-01',
                            periodeTil: '2026-06-10',
                            skalOppholdeSegIUtlandetIPerioden: YesOrNo.NO,
                            skalTaUtFerieIPerioden: YesOrNo.NO,
                        }
                      : stepId === SøknadStepId.OMSORGSTILBUD
                        ? { erIOmsorgstilbudFortid: YesOrNo.NO }
                        : stepId === SøknadStepId.MEDLEMSKAP
                          ? {
                                harBoddUtenforNorgeSiste12Mnd: YesOrNo.NO,
                                skalBoUtenforNorgeNeste12Mnd: YesOrNo.NO,
                            }
                          : { barnetSøknadenGjelder: barn.aktørId };
            const data = formValuesToSøknadsdata(stepId, values);
            expect(data).toBeDefined();
            routes.push(store.getState().commitState(stepId, data).newRoute);
        }

        expect(routes).toEqual([
            'soknadsperiode',
            'arbeidssituasjon',
            'omsorgstilbud',
            'medlemskap',
            'legeerklaering',
            'oppsummering',
        ]);
        expect(store.getState().includedSteps.filter((step) => step.completed)).toHaveLength(6);
        expect(store.getState().resumeStepId).toBe(SøknadStepId.OPPSUMMERING);
        expect(store.getState().søknadSendt).toBe(false);
    });

    it('lar ruteguarden gjenkjenne nettleserens URL for nattevåk og beredskap', () => {
        const path = `/soknad/${søknadStepConfig[SøknadStepId.NATTEVÅK_OG_BEREDSKAP].route}`;
        const pathname = new URL(path, 'http://localhost').pathname;

        expect(matchPath({ path, end: false }, pathname)).not.toBeNull();
    });

    it('fjerner nattevåk og beredskap når omsorgstilbud ikke lenger gjelder', () => {
        const store = createStore();
        store.getState().init(null);
        store.getState().commitState(SøknadStepId.OMSORGSTILBUD, { svarFortid: 'JA' });
        store.getState().commitState(SøknadStepId.NATTEVÅK_OG_BEREDSKAP, {
            nattevåk: { harNattevåk: true, tilleggsinformasjon: 'Beskrivelse' },
            beredskap: { beredskap: false },
        });

        store.getState().commitState(SøknadStepId.OMSORGSTILBUD, { svarFortid: 'NEI' });

        expect(store.getState().søknadsdata[SøknadStepId.NATTEVÅK_OG_BEREDSKAP]).toBeUndefined();
        expect(store.getState().includedSteps.map(({ stepId }) => stepId)).not.toContain(
            SøknadStepId.NATTEVÅK_OG_BEREDSKAP,
        );
    });

    it('gjenopptar skallet på neste steg med tidligere steg fullført', () => {
        const store = createStore();
        store.getState().init({
            versjon: MELLOMLAGRING_VERSJON,
            resumeStepId: SøknadStepId.SOKNADSPERIODE,
            søknadsdata: {
                [SøknadStepId.OPPLYSNINGER_OM_BARNET]: { type: 'registrertBarn', registrertBarn: barn },
            },
        });

        expect(store.getState().includedSteps[0].completed).toBe(true);
        expect(
            store.getState().commitState(
                SøknadStepId.SOKNADSPERIODE,
                formValuesToSøknadsdata(SøknadStepId.SOKNADSPERIODE, {
                    periodeFra: '2026-06-01',
                    periodeTil: '2026-06-10',
                    skalOppholdeSegIUtlandetIPerioden: YesOrNo.NO,
                    skalTaUtFerieIPerioden: YesOrNo.NO,
                }),
            ),
        ).toMatchObject({
            newResumeStepId: SøknadStepId.ARBEIDSSITUASJON,
            newRoute: 'arbeidssituasjon',
        });
    });
});
