import { legeerklæringToSoknadDTO } from '@app/utils/legeerklæringToSoknadDTO';
import { toUploadedFile } from '@sif/soknad-forms';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@sif/api/k9-brukerdialog-prosessering', () => ({
    getVedleggApiUrl: (id: string) => `https://api.example.test/vedlegg/${id}`,
}));

import { toLegeerklæringSøknadsdata } from '../legeerklæringStegUtils';

describe('Mapping av legeerklæring', () => {
    it('sender bare ferdig opplastede vedlegg med backend-URL', () => {
        const uploaded = toUploadedFile({
            id: 'vedlegg-1',
            url: '/vedlegg/vedlegg-1',
            backendUrl: 'https://api.example.test/vedlegg/vedlegg-1',
            name: 'legeerklaering.pdf',
            size: 100,
            type: 'application/pdf',
            lastModified: 1,
        });

        const søknadsdata = toLegeerklæringSøknadsdata({
            vedlegg: [
                uploaded,
                { ...uploaded, uploaded: false, pending: true, info: undefined },
                { ...uploaded, uploaded: false, error: true, info: undefined },
            ],
        });

        expect(legeerklæringToSoknadDTO(søknadsdata)).toEqual({
            vedlegg: ['https://api.example.test/vedlegg/vedlegg-1'],
        });
    });
});
