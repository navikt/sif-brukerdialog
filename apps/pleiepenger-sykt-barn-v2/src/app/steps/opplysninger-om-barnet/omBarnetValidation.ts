import { UploadedFile } from '@sif/rhf';
import { isUploadedVedlegg } from '@sif/soknad-forms';

export const validateFødselsattest = (files: UploadedFile[] = []) => {
    // V1 tillater 100 filer, mens fellesvalidatoren er begrenset til 20.
    const uploadedFiles = files.filter(isUploadedVedlegg);
    const totalSize = uploadedFiles.reduce((size, file) => size + file.file.size, 0);
    if (totalSize > 24 * 1024 * 1024) {
        return 'maxTotalSizeExceeded';
    }
    return uploadedFiles.length > 100 ? 'tooManyVedlegg' : undefined;
};
