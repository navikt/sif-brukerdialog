import { decoratorLocaleUtils } from '@sif/soknad-ui';
import { getSifLenker } from '@sif/soknad-ui/lenker';

import { getAppEnv } from './setup/appEnv';

export const getLenker = () => ({
    ...getSifLenker(decoratorLocaleUtils.getLocaleFromSessionStorage(), getAppEnv().ENV === 'dev' ? 'dev' : 'prod'),
    endringsmelding: 'https://nav.no/familie/sykdom-i-familien/soknad/endringsmelding-pleiepenger',
});
