import type { OmBarnaSøknadsdata } from '@app/types/Soknadsdata';

import type { OmBarnaFormValues } from './types';

export const toOmBarnaFormValues = (søknadsdata: OmBarnaSøknadsdata | undefined): OmBarnaFormValues => ({
    andreBarn: søknadsdata?.andreBarn ?? [],
});

export const toOmBarnaSøknadsdata = (values: OmBarnaFormValues): OmBarnaSøknadsdata => ({
    andreBarn: values.andreBarn ?? [],
});
