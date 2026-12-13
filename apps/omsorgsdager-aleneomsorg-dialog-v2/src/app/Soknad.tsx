import { formValuesToSøknadsdata } from '@app/utils/formValuesToSøknadsdata';
import { SøknadProvider, SøknadStepGuard } from '@sif/soknad-app';
import { Navigate, Route, Routes } from 'react-router-dom';

import { useAppContext } from './context/AppContext';
import { useAppIntl } from './i18n';
import { KvitteringPage, VelkommenPage } from './pages';
import { getAppEnv } from './setup/appEnv';
import { APP_YTELSE, MELLOMLAGRING_VERSJON } from './setup/constants';
import { søknadStepConfig, søknadStepOrder } from './setup/soknadStepConfig';
import { OmOmsorgenForBarnSteg, OppsummeringSteg, TidspunktForAleneomsorgSteg } from './steps';
import { SøknadStepId } from './types/SoknadStepId';

export const Søknad = () => {
    const { text } = useAppIntl();
    const { registrerteBarn } = useAppContext();
    const { SIF_PUBLIC_MINSIDE_URL } = getAppEnv();

    return (
        <SøknadProvider
            config={søknadStepConfig}
            stepOrder={søknadStepOrder}
            ytelse={APP_YTELSE}
            versjon={MELLOMLAGRING_VERSJON}
            mellomlagringGrunnlag={{ antallBarn: registrerteBarn.length }}
            applicationTitle={text('application.title')}
            resumeLaterUrl={SIF_PUBLIC_MINSIDE_URL}
            formValuesToSøknadsdata={formValuesToSøknadsdata}
            kvitteringElement={<KvitteringPage />}>
            <Routes>
                <Route path="/" element={<VelkommenPage />} />
                <Route path="/soknad" element={<SøknadStepGuard basePath="/soknad" />}>
                    <Route
                        path={søknadStepConfig[SøknadStepId.OM_OMSORGEN_FOR_BARN].route}
                        element={<OmOmsorgenForBarnSteg />}
                    />
                    <Route
                        path={søknadStepConfig[SøknadStepId.TIDSPUNKT_FOR_ALENEOMSORG].route}
                        element={<TidspunktForAleneomsorgSteg />}
                    />
                    <Route path={søknadStepConfig[SøknadStepId.OPPSUMMERING].route} element={<OppsummeringSteg />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </SøknadProvider>
    );
};
