import { LegeerklæringSøknadsdata } from '@app/types/LegeerklæringSoknadsdata';
import { getVedleggApiUrl } from '@sif/api/k9-brukerdialog-prosessering';
import { isUploadedVedlegg, toPersistedVedlegg, toUploadedFile } from '@sif/soknad-forms';

import { LegeerklæringFormValues } from './types';

export const toLegeerklæringFormValues = (
    søknadsdata: LegeerklæringSøknadsdata | undefined,
): LegeerklæringFormValues => ({
    vedlegg: søknadsdata?.vedlegg.map(toUploadedFile) ?? [],
});

export const toLegeerklæringSøknadsdata = (values: LegeerklæringFormValues): LegeerklæringSøknadsdata => ({
    vedlegg: (values.vedlegg ?? [])
        .filter(isUploadedVedlegg)
        .map((file) => toPersistedVedlegg(file, getVedleggApiUrl(file.info.id))),
});
