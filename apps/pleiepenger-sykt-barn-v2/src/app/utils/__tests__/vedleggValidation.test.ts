import { PersistedVedlegg, toUploadedFile } from '@sif/soknad-forms';
import { describe, expect, it } from 'vitest';

import { validateVedlegg } from '../vedleggValidation';

describe('Validering av vedlegg', () => {
    it('tillater ingen vedlegg og deler grensene på 24 MB og 100 filer mellom vedleggslistene', () => {
        const vedlegg: PersistedVedlegg = {
            id: 'attest-1',
            url: '/vedlegg/attest-1',
            backendUrl: 'https://api.example.test/vedlegg/attest-1',
            name: 'fødselsattest.pdf',
            size: 24 * 1024 * 1024,
            type: 'application/pdf',
            lastModified: 0,
        };
        const file = toUploadedFile(vedlegg);

        expect(validateVedlegg([])).toBeUndefined();
        expect(validateVedlegg([file])).toBeUndefined();
        expect(validateVedlegg([toUploadedFile({ ...vedlegg, size: vedlegg.size + 1 })])).toBe(
            'maxTotalSizeExceeded',
        );
        expect(
            validateVedlegg(Array.from({ length: 100 }, () => toUploadedFile({ ...vedlegg, size: 1 }))),
        ).toBeUndefined();
        expect(validateVedlegg(Array.from({ length: 101 }, () => toUploadedFile({ ...vedlegg, size: 1 })))).toBe(
            'tooManyVedlegg',
        );
        expect(
            validateVedlegg(
                Array.from({ length: 50 }, () => toUploadedFile({ ...vedlegg, size: 1 })),
                Array.from({ length: 51 }, () => toUploadedFile({ ...vedlegg, size: 1 })),
            ),
        ).toBe('tooManyVedlegg');
        expect(
            validateVedlegg(
                [toUploadedFile({ ...vedlegg, size: 12 * 1024 * 1024 })],
                [toUploadedFile({ ...vedlegg, size: 12 * 1024 * 1024 + 1 })],
            ),
        ).toBe('maxTotalSizeExceeded');
    });
});
