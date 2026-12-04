import { useAppIntl } from '@app/i18n';
import { getLenker } from '@app/lenker';
import { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { validateVedlegg } from '@app/utils/vedleggValidation';
import { useManglendeVedlegg } from '@sif/api/k9-brukerdialog-prosessering';
import { useSifValidate } from '@sif/rhf';
import { useMellomlagring, useSøknadsdata } from '@sif/soknad-app';
import { toUploadedFile, VedleggPanel } from '@sif/soknad-forms';
import { useState } from 'react';
import { useFormContext } from 'react-hook-form';

import { OmBarnetFormValues } from './types';

export const FødselsattestPart = ({ headingLevel }: { headingLevel: '3' | '4' }) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('omBarnetForm');
    const { getValues } = useFormContext<OmBarnetFormValues>();
    const { lagre } = useMellomlagring();
    const søknadsdata = useSøknadsdata<Søknadsdata>();
    const legeerklæring = (søknadsdata[SøknadStepId.LEGEERKLÆRING]?.vedlegg ?? []).map(toUploadedFile);
    const [initialFiles] = useState(() => getValues('fødselsattest') ?? []);
    const { data: manglendeVedleggIder } = useManglendeVedlegg(
        initialFiles.flatMap((file) => (file.info ? [file.info.id] : [])),
    );

    return (
        <VedleggPanel<OmBarnetFormValues>
            name="fødselsattest"
            label={text('steg.omBarnet.fødselsattest.vedlegg')}
            initialFiles={initialFiles}
            otherFiles={legeerklæring}
            manglendeVedleggIder={manglendeVedleggIder}
            validate={validateField('fødselsattest', (files) => validateVedlegg(files, legeerklæring))}
            onVedleggEndret={() => lagre()}
            uploadLaterURL={getLenker().pleiepengerEttersending}
            showPictureScanningGuide
            headingLevel={headingLevel}
            limits={{ MAX_FILES: 100, MAX_SIZE_MB: 10 }}
        />
    );
};
