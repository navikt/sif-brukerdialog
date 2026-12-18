import { OmsorgsdagerAnnenForelderIkkeTilsynApp } from '@sif/app-register';
import { DemoInfoAlert, DemoWatermark } from '@sif/soknad-ui';
import { ReactNode } from 'react';
import { HashRouter } from 'react-router-dom';

import { ScenarioHeader } from './ScenarioHeader';

const DemoAppRouter = ({ children }: { children: ReactNode }) => {
    return (
        <HashRouter>
            <DemoWatermark>
                <ScenarioHeader />
                <DemoInfoAlert appTitle={OmsorgsdagerAnnenForelderIkkeTilsynApp.tittel.nb} />
                {children}
            </DemoWatermark>
        </HashRouter>
    );
};

export default DemoAppRouter;
