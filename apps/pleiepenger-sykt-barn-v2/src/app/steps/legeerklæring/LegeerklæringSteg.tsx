import { AppText, useAppIntl } from '@app/i18n';
import { getLenker } from '@app/lenker';
import { LegeerklæringSøknadsdata } from '@app/types/LegeerklæringSoknadsdata';
import { OmBarnetSøknadsdata } from '@app/types/OmBarnetSoknadsdata';
import { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { validateVedlegg } from '@app/utils/vedleggValidation';
import { BodyLong } from '@navikt/ds-react';
import { useManglendeVedlegg } from '@sif/api/k9-brukerdialog-prosessering';
import { UploadedFile, useSifValidate } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useMellomlagring, useSøknadsdata, useSøknadStepForm } from '@sif/soknad-app';
import { toUploadedFile, VedleggPanel } from '@sif/soknad-forms';
import { FormLayout, SifGuidePanel } from '@sif/soknad-ui/components';

import { toLegeerklæringFormValues, toLegeerklæringSøknadsdata } from './legeerklæringStegUtils';
import { LegeerklæringFormValues } from './types';

const stepId = SøknadStepId.LEGEERKLÆRING;

const getFødselsattest = (data: OmBarnetSøknadsdata | undefined) =>
    data?.type === 'annetBarnUtenFnr' ? data.fødselsattest.map(toUploadedFile) : [];

export const LegeerklæringSteg = () => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('legeerklæringForm');
    const søknadsdata = useSøknadsdata<Søknadsdata>();
    const fødselsattest = getFødselsattest(søknadsdata[SøknadStepId.OPPLYSNINGER_OM_BARNET]);

    const { methods, onSubmit, defaultValues } = useSøknadStepForm<LegeerklæringSøknadsdata, LegeerklæringFormValues>({
        stepId,
        toFormValues: toLegeerklæringFormValues,
        toSøknadsdata: toLegeerklæringSøknadsdata,
    });
    const { lagre } = useMellomlagring();
    const vedlegg: UploadedFile[] = methods.watch('vedlegg') ?? [];
    const hasPendingUploads = vedlegg.some((file) => file.pending);
    const { data: manglendeVedleggIder } = useManglendeVedlegg(
        (defaultValues.vedlegg ?? []).flatMap((file) => (file.info ? [file.info.id] : [])),
    );

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit} submitDisabled={hasPendingUploads}>
                <FormLayout.Content>
                    <SifGuidePanel>
                        <BodyLong>
                            <AppText id="legeerklæringSteg.counsellorpanel.1" />
                        </BodyLong>
                        <BodyLong>
                            <AppText id="legeerklæringSteg.counsellorpanel.2" />
                        </BodyLong>
                    </SifGuidePanel>
                    <VedleggPanel<LegeerklæringFormValues>
                        name="vedlegg"
                        label={text('legeerklæringSteg.vedlegg.label')}
                        initialFiles={defaultValues.vedlegg}
                        otherFiles={fødselsattest}
                        onVedleggEndret={() => lagre()}
                        uploadLaterURL={getLenker().pleiepengerEttersending}
                        validate={validateField('vedlegg', (files) => validateVedlegg(files, fødselsattest))}
                        limits={{ MAX_FILES: 100, MAX_SIZE_MB: 10 }}
                        showPictureScanningGuide
                        manglendeVedleggIder={manglendeVedleggIder}
                    />
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
