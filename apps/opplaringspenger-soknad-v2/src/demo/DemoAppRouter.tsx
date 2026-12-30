import { OpplæringspengerApp } from '@sif/app-register';
import { DemoInfoAlert, DemoWatermark } from '@sif/soknad-ui';
import type { ReactNode } from 'react';
import { HashRouter } from 'react-router-dom';

import { ScenarioHeader } from './ScenarioHeader';

const DemoAppRouter = ({ children }: { children: ReactNode }) => (
    <HashRouter>
        <DemoWatermark>
            <ScenarioHeader />
            <DemoInfoAlert appTitle={OpplæringspengerApp.tittel.nb} />
            {children}
        </DemoWatermark>
    </HashRouter>
);

export default DemoAppRouter;
