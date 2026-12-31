import { AppText, useAppIntl } from '@app/i18n';
import { getLenker } from '@app/lenker';
import type { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyLong } from '@navikt/ds-react';
import { useManglendeVedlegg } from '@sif/api/k9-brukerdialog-prosessering';
import { type UploadedFile, useSifValidate } from '@sif/rhf';
import { useMellomlagring, useSøknadsdata } from '@sif/soknad-app';
import { toUploadedFile, VedleggPanel } from '@sif/soknad-forms';
import { FormLayout } from '@sif/soknad-ui/components';
import { getVedleggValidator } from '@sif/validation';
import { useState } from 'react';

import type { OmBarnetFormValues } from '../types';

interface Props {
    initialFiles?: UploadedFile[];
    headingLevel: '2' | '3';
}

export const FødselsattestSeksjon = ({ initialFiles = [], headingLevel }: Props) => {
    const { text, locale } = useAppIntl();
    const { validateField } = useSifValidate('omBarnetForm');
    const { lagre } = useMellomlagring();
    const søknadsdata = useSøknadsdata<Søknadsdata>();
    const andreVedlegg = (søknadsdata[SøknadStepId.LEGEERKLÆRING]?.vedlegg ?? []).map(toUploadedFile);
    // Låses ved første render. initialFiles endres når lagre() oppdaterer utkastet, og da skal sjekken ikke kjøres på nytt.
    const [initielleVedleggIder] = useState(() => initialFiles.flatMap((file) => (file.info ? [file.info.id] : [])));
    const { data: manglendeVedleggIder } = useManglendeVedlegg(initielleVedleggIder);

    return (
        <FormLayout.Section title={text('omBarnetSteg.fødselsattest.tittel')} titleLevel={headingLevel}>
            <BodyLong spacing>
                <AppText id="omBarnetSteg.fødselsattest.info" />
            </BodyLong>
            <VedleggPanel<OmBarnetFormValues>
                name="fødselsattest"
                initialFiles={initialFiles}
                otherFiles={andreVedlegg}
                manglendeVedleggIder={manglendeVedleggIder}
                label={text('omBarnetSteg.fødselsattest.vedlegg')}
                validate={validateField(
                    'fødselsattest',
                    getVedleggValidator({
                        otherFiles: andreVedlegg,
                    }),
                )}
                onVedleggEndret={() => lagre()}
                uploadLaterURL={getLenker(locale).ettersend}
                showPictureScanningGuide
                headingLevel={headingLevel === '3' ? '4' : '3'}
            />
        </FormLayout.Section>
    );
};
