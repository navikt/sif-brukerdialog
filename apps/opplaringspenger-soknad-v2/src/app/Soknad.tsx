import { useFormValuesToSøknadsdata } from '@app/utils/formValuesToSøknadsdata';
import { SøknadProvider, SøknadStepGuard } from '@sif/soknad-app';
import { Navigate, Route, Routes } from 'react-router-dom';

import { useAppContext } from './context/AppContext';
import { useAppIntl } from './i18n';
import { KvitteringPage, VelkommenPage } from './pages';
import { getAppEnv } from './setup/appEnv';
import { APP_YTELSE, MELLOMLAGRING_VERSJON } from './setup/constants';
import { søknadStepConfig, søknadStepOrder } from './setup/soknadStepConfig';
import { validateMellomlagring } from './setup/validateMellomlagring';
import {
    ArbeidssituasjonSteg,
    ArbeidstidSteg,
    KursSteg,
    LegeerklæringSteg,
    MedlemskapSteg,
    OmBarnetSteg,
} from './steps';
import { OppsummeringSteg } from './steps/oppsummering/OppsummeringSteg';
import { SøknadStepId } from './types/SoknadStepId';

export const Søknad = () => {
    const { text } = useAppIntl();
    const { registrerteBarn, institusjoner } = useAppContext();
    const { SIF_PUBLIC_MINSIDE_URL } = getAppEnv();
    const formValuesToSøknadsdata = useFormValuesToSøknadsdata();

    return (
        <SøknadProvider
            config={søknadStepConfig}
            stepOrder={søknadStepOrder}
            ytelse={APP_YTELSE}
            versjon={MELLOMLAGRING_VERSJON}
            mellomlagringGrunnlag={{ antallBarn: registrerteBarn.length }}
            validateMellomlagring={(blob) => validateMellomlagring(blob, institusjoner)}
            applicationTitle={text('application.title')}
            resumeLaterUrl={SIF_PUBLIC_MINSIDE_URL}
            formValuesToSøknadsdata={formValuesToSøknadsdata}
            kvitteringElement={<KvitteringPage />}>
            <Routes>
                <Route path="/" element={<VelkommenPage />} />
                <Route path="/soknad" element={<SøknadStepGuard basePath="/soknad" />}>
                    <Route path={søknadStepConfig[SøknadStepId.OM_BARNET].route} element={<OmBarnetSteg />} />
                    <Route path={søknadStepConfig[SøknadStepId.KURS].route} element={<KursSteg />} />
                    <Route
                        path={søknadStepConfig[SøknadStepId.ARBEIDSSITUASJON].route}
                        element={<ArbeidssituasjonSteg />}
                    />
                    <Route path={søknadStepConfig[SøknadStepId.ARBEIDSTID].route} element={<ArbeidstidSteg />} />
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
