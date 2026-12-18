import { useAppContext } from '@app/context/AppContext';
import { getAppEnv } from '@app/setup/appEnv';
import { APP_YTELSE, MELLOMLAGRING_VERSJON } from '@app/setup/constants';
import { søknadStepConfig, søknadStepOrder } from '@app/setup/soknadStepConfig';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { createFormValuesToSøknadsdata } from '@app/utils/formValuesToSøknadsdata';
import { SøknadProvider, SøknadStepGuard } from '@sif/soknad-app';
import { SkyraHandler, SkyraSlug, SkyraTestPage } from '@sif/surveys';
import { useMemo } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';

import { useAppIntl } from './i18n';
import { KvitteringPage, VelkommenPage } from './pages';
import {
    ArbeidssituasjonSteg,
    ArbeidstidSteg,
    LegeerklæringSteg,
    MedlemskapSteg,
    NattevåkOgBeredskapSteg,
    OmsorgstilbudSteg,
    OpplysningerOmBarnetSteg,
    OppsummeringSteg,
    SøknadsperiodeSteg,
} from './steps';

export const Søknad = () => {
    const { text } = useAppIntl();
    const { barn } = useAppContext();
    const formValuesToSøknadsdata = useMemo(
        () =>
            createFormValuesToSøknadsdata(barn, {
                visNormalarbeidstidForIkkeFrilanser:
                    getAppEnv().SIF_PUBLIC_FEATURE_NORMALARBEIDST_IKKE_FRILANSER === 'on',
            }),
        [barn],
    );
    const location = useLocation();

    if (location.pathname.includes('skyra/test')) {
        return <SkyraTestPage slugs={[SkyraSlug.pleiepenger_sykt_barn]} />;
    }

    return (
        <SøknadProvider
            config={søknadStepConfig}
            stepOrder={søknadStepOrder}
            ytelse={APP_YTELSE}
            versjon={MELLOMLAGRING_VERSJON}
            mellomlagringGrunnlag={{ antallBarn: barn.length }}
            applicationTitle={text('application.title')}
            formValuesToSøknadsdata={formValuesToSøknadsdata}
            kvitteringElement={<KvitteringPage />}>
            <SkyraHandler />
            <Routes>
                <Route path="/" element={<VelkommenPage />} />
                <Route path="/soknad" element={<SøknadStepGuard basePath="/soknad" />}>
                    <Route
                        path={søknadStepConfig[SøknadStepId.OPPLYSNINGER_OM_BARNET].route}
                        element={<OpplysningerOmBarnetSteg />}
                    />
                    <Route
                        path={søknadStepConfig[SøknadStepId.SOKNADSPERIODE].route}
                        element={<SøknadsperiodeSteg />}
                    />
                    <Route
                        path={søknadStepConfig[SøknadStepId.ARBEIDSSITUASJON].route}
                        element={<ArbeidssituasjonSteg />}
                    />
                    <Route path={søknadStepConfig[SøknadStepId.ARBEIDSTID].route} element={<ArbeidstidSteg />} />
                    <Route path={søknadStepConfig[SøknadStepId.OMSORGSTILBUD].route} element={<OmsorgstilbudSteg />} />
                    <Route
                        path={søknadStepConfig[SøknadStepId.NATTEVÅK_OG_BEREDSKAP].route}
                        element={<NattevåkOgBeredskapSteg />}
                    />
                    <Route path={søknadStepConfig[SøknadStepId.MEDLEMSKAP].route} element={<MedlemskapSteg />} />
                    <Route path={søknadStepConfig[SøknadStepId.LEGEERKLÆRING].route} element={<LegeerklæringSteg />} />
                    <Route path={søknadStepConfig[SøknadStepId.OPPSUMMERING].route} element={<OppsummeringSteg />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </SøknadProvider>
    );
};
