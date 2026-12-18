import type { LegeerklæringSøknadsdata } from '@app/types/Soknadsdata';
import { getVedleggApiUrl } from '@sif/api/k9-brukerdialog-prosessering';
import { YesOrNo } from '@sif/rhf';
import { isUploadedVedlegg, toPersistedVedlegg, toUploadedFile } from '@sif/soknad-forms';

import { LegeerklæringFormFields, LegeerklæringFormValues } from './types';

export const toLegeerklæringFormValues = (
    søknadsdata: LegeerklæringSøknadsdata | undefined,
): LegeerklæringFormValues => ({
    [LegeerklæringFormFields.vedlegg]: søknadsdata?.vedlegg.map(toUploadedFile) ?? [],
    [LegeerklæringFormFields.skalEttersendeVedlegg]:
        søknadsdata === undefined ? YesOrNo.UNANSWERED : søknadsdata.skalEttersendeVedlegg ? YesOrNo.YES : YesOrNo.NO,
    [LegeerklæringFormFields.vedleggSomSkalEttersendes]:
        søknadsdata?.skalEttersendeVedlegg && søknadsdata.vedleggSomSkalEttersendes
            ? [...søknadsdata.vedleggSomSkalEttersendes]
            : [],
});

export const toLegeerklæringSøknadsdata = (values: LegeerklæringFormValues): LegeerklæringSøknadsdata | undefined => {
    const skalEttersendeVedlegg = values[LegeerklæringFormFields.skalEttersendeVedlegg];
    if (skalEttersendeVedlegg !== YesOrNo.YES && skalEttersendeVedlegg !== YesOrNo.NO) {
        return undefined;
    }

    return {
        vedlegg: (values[LegeerklæringFormFields.vedlegg] ?? [])
            .filter(isUploadedVedlegg)
            .map((file) => toPersistedVedlegg(file, getVedleggApiUrl(file.info.id))),
        skalEttersendeVedlegg: skalEttersendeVedlegg === YesOrNo.YES,
        vedleggSomSkalEttersendes:
            skalEttersendeVedlegg === YesOrNo.YES
                ? [...(values[LegeerklæringFormFields.vedleggSomSkalEttersendes] ?? [])]
                : undefined,
    };
};
