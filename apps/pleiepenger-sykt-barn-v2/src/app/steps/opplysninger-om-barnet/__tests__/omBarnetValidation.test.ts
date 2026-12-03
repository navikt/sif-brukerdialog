import { PersistedVedlegg, toUploadedFile } from '@sif/soknad-forms';
import { describe, expect, it } from 'vitest';

import { validateFødselsattest } from '../omBarnetValidation';

describe('Validering av fødselsattest', () => {
    it('tillater tom fødselsattest og beholder grensene på 100 filer og 24 MB', () => {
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

        expect(validateFødselsattest([])).toBeUndefined();
        expect(validateFødselsattest([file])).toBeUndefined();
        expect(validateFødselsattest([toUploadedFile({ ...vedlegg, size: vedlegg.size + 1 })])).toBe(
            'maxTotalSizeExceeded',
        );
        expect(
            validateFødselsattest(Array.from({ length: 100 }, () => toUploadedFile({ ...vedlegg, size: 1 }))),
        ).toBeUndefined();
        expect(validateFødselsattest(Array.from({ length: 101 }, () => toUploadedFile({ ...vedlegg, size: 1 })))).toBe(
            'tooManyVedlegg',
        );
    });
});
