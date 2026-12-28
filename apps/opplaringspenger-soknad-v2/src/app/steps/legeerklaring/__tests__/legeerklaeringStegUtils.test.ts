import { VedleggType } from '@app/types/Soknadsdata';
import { YesOrNo } from '@sif/rhf';
import { toUploadedFile } from '@sif/soknad-forms';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@sif/api/k9-brukerdialog-prosessering', () => ({
    getVedleggApiUrl: (id: string) => `https://api.example.test/vedlegg/${id}`,
}));

import { toLegeerklæringFormValues, toLegeerklæringSøknadsdata } from '../legeerklaeringStegUtils';

const persistedVedlegg = {
    id: 'vedlegg-1',
    url: '/vedlegg/vedlegg-1',
    backendUrl: 'https://api.example.test/vedlegg/vedlegg-1',
    name: 'legeerklaering.pdf',
    size: 100,
    type: 'application/pdf',
    lastModified: 1,
};

describe('Mapping av dokumentasjon', () => {
    it('lagrer bare ferdig opplastede vedlegg med backend-URL', () => {
        const uploaded = toUploadedFile(persistedVedlegg);

        expect(
            toLegeerklæringSøknadsdata({
                vedlegg: [
                    uploaded,
                    { ...uploaded, uploaded: false, pending: true, info: undefined },
                    { ...uploaded, uploaded: false, error: true, info: undefined },
                ],
                skalEttersendeVedlegg: YesOrNo.YES,
                vedleggSomSkalEttersendes: [VedleggType.KURSINFORMASJON],
            }),
        ).toEqual({
            vedlegg: [persistedVedlegg],
            skalEttersendeVedlegg: true,
            vedleggSomSkalEttersendes: [VedleggType.KURSINFORMASJON],
        });
    });

    it('hydrerer lagrede vedlegg og tar med ettersendingsvalget', () => {
        const formValues = toLegeerklæringFormValues({
            vedlegg: [persistedVedlegg],
            skalEttersendeVedlegg: false,
            vedleggSomSkalEttersendes: [VedleggType.ANNET],
        });

        expect(formValues.vedlegg[0]).toMatchObject({
            pending: false,
            uploaded: true,
            error: false,
            info: { id: 'vedlegg-1', url: '/vedlegg/vedlegg-1' },
        });
        expect(formValues.skalEttersendeVedlegg).toBe(YesOrNo.NO);
        expect(formValues.vedleggSomSkalEttersendes).toEqual([]);
    });

    it('fjerner kategorier når vedlegg ikke skal ettersendes', () => {
        expect(
            toLegeerklæringSøknadsdata({
                vedlegg: [],
                skalEttersendeVedlegg: YesOrNo.NO,
                vedleggSomSkalEttersendes: [VedleggType.LEGEERKLÆRING],
            }),
        ).toEqual({
            vedlegg: [],
            skalEttersendeVedlegg: false,
            vedleggSomSkalEttersendes: undefined,
        });
    });

    it('gir ingen søknadsdata når ettersending ikke er besvart', () => {
        expect(
            toLegeerklæringSøknadsdata({
                vedlegg: [toUploadedFile(persistedVedlegg)],
                skalEttersendeVedlegg: YesOrNo.UNANSWERED,
            }),
        ).toBeUndefined();
    });

    it('gir samme søknadsdata etter hydrering og tilbakemapping', () => {
        const søknadsdata = {
            vedlegg: [persistedVedlegg],
            skalEttersendeVedlegg: true,
            vedleggSomSkalEttersendes: [VedleggType.LEGEERKLÆRING, VedleggType.ANNET],
        };

        expect(toLegeerklæringSøknadsdata(toLegeerklæringFormValues(søknadsdata))).toEqual(søknadsdata);
    });
});
