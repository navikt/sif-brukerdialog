import { useAppIntl } from '@app/i18n';
import { useManglendeVedlegg } from '@sif/api/k9-brukerdialog-prosessering';
import { useSifValidate } from '@sif/rhf';
import { useMellomlagring } from '@sif/soknad-app';
import { VedleggPanel } from '@sif/soknad-forms';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';

import { validateFødselsattest } from './omBarnetValidation';
import { OmBarnetFormValues } from './types';

export const FødselsattestPart = ({ headingLevel }: { headingLevel: '3' | '4' }) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('omBarnetForm');
    const { getValues } = useFormContext<OmBarnetFormValues>();
    const { lagre } = useMellomlagring();
    const [initialFiles] = useState(() => getValues('fødselsattest') ?? []);
    const { data: manglendeVedleggIder } = useManglendeVedlegg(
        initialFiles.flatMap((file) => (file.info ? [file.info.id] : [])),
    );

    return (
        <VedleggPanel<OmBarnetFormValues>
            name="fødselsattest"
            label={text('steg.omBarnet.fødselsattest.vedlegg')}
            initialFiles={initialFiles}
            manglendeVedleggIder={manglendeVedleggIder}
            validate={validateField('fødselsattest', validateFødselsattest)}
            onVedleggEndret={() => lagre()}
            uploadLaterURL="https://www.nav.no/start/ettersend-soknad-pleiepenger"
            showPictureScanningGuide
            headingLevel={headingLevel}
            limits={{ MAX_FILES: 100, MAX_SIZE_MB: 10 }}
        />
    );
};
