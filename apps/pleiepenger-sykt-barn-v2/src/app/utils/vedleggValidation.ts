import { UploadedFile } from '@sif/rhf';
import { isUploadedVedlegg } from '@sif/soknad-forms';

const MAX_TOTAL_VEDLEGG_SIZE_BYTES = 24 * 1024 * 1024;
const MAX_VEDLEGG_COUNT = 100;

export const validateVedlegg = (files: UploadedFile[] = [], otherFiles: UploadedFile[] = []) => {
    const uploadedFiles = [...files, ...otherFiles].filter(isUploadedVedlegg);
    const totalSize = uploadedFiles.reduce((size, file) => size + file.file.size, 0);

    if (totalSize > MAX_TOTAL_VEDLEGG_SIZE_BYTES) {
        return 'maxTotalSizeExceeded';
    }
    return uploadedFiles.length > MAX_VEDLEGG_COUNT ? 'tooManyVedlegg' : undefined;
};
