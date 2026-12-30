import type { LegeerklæringSøknadsdata } from '@app/types/Soknadsdata';
import { getVedleggApiUrl } from '@sif/api/k9-brukerdialog-prosessering';
import { isUploadedVedlegg, toPersistedVedlegg, toUploadedFile } from '@sif/soknad-forms';
import { getYesOrNoFromBoolean, yesOrNoIsAnswered, yesOrNoToBoolean } from '@sif/utils';

import { LegeerklæringFormValues } from './types';

export const toLegeerklæringFormValues = (
    søknadsdata: LegeerklæringSøknadsdata | undefined,
): LegeerklæringFormValues => ({
    vedlegg: søknadsdata?.vedlegg.map(toUploadedFile) ?? [],
    skalEttersendeVedlegg: getYesOrNoFromBoolean(søknadsdata?.skalEttersendeVedlegg),
    vedleggSomSkalEttersendes: søknadsdata?.skalEttersendeVedlegg ? (søknadsdata.vedleggSomSkalEttersendes ?? []) : [],
});

export const toLegeerklæringSøknadsdata = (values: LegeerklæringFormValues): LegeerklæringSøknadsdata | undefined => {
    if (!yesOrNoIsAnswered(values.skalEttersendeVedlegg)) {
        return undefined;
    }
    const skalEttersendeVedlegg = yesOrNoToBoolean(values.skalEttersendeVedlegg) === true;

    return {
        vedlegg: values.vedlegg
            .filter(isUploadedVedlegg)
            .map((file) => toPersistedVedlegg(file, getVedleggApiUrl(file.info.id))),
        skalEttersendeVedlegg,
        vedleggSomSkalEttersendes: skalEttersendeVedlegg ? (values.vedleggSomSkalEttersendes ?? []) : undefined,
    };
};
