import { AppText, useAppIntl } from '@app/i18n';
import { getLenker } from '@app/lenker';
import { LegeerklæringSøknadsdata, Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { useManglendeVedlegg } from '@sif/api/k9-brukerdialog-prosessering';
import { UploadedFile, useSifValidate } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useMellomlagring, useSøknadsdata, useSøknadStepForm } from '@sif/soknad-app';
import { toUploadedFile, VedleggPanel } from '@sif/soknad-forms';
import { FormLayout, SifGuidePanel } from '@sif/soknad-ui/components';
import { getVedleggValidator } from '@sif/validation';

import { toLegeerklæringFormValues, toSøknadsdata } from './legeerklæringStegUtils';
import { LegeerklæringFormFields, LegeerklæringFormValues } from './types';

const stepId = SøknadStepId.LEGEERKLÆRING;

export const LegeerklæringSteg = () => {
    const lenker = getLenker();
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('legeerklæringForm');

    const søknadsdata = useSøknadsdata<Søknadsdata>();
    const samværsavtaleFiles = (søknadsdata[SøknadStepId.DELT_BOSTED]?.samværsavtale ?? []).map(toUploadedFile);

    const { methods, onSubmit, defaultValues } = useSøknadStepForm<LegeerklæringSøknadsdata, LegeerklæringFormValues>({
        stepId,
        toFormValues: toLegeerklæringFormValues,
        toSøknadsdata,
    });

    const { lagre } = useMellomlagring(stepId);

    const vedlegg: UploadedFile[] = methods.watch(LegeerklæringFormFields.vedlegg) ?? [];
    const hasPendingUploads = vedlegg.some((file) => file.pending);

    const { data: manglendeVedleggIder } = useManglendeVedlegg(
        (defaultValues[LegeerklæringFormFields.vedlegg] ?? []).flatMap((f) => (f.info ? [f.info.id] : [])),
    );

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit} submitDisabled={hasPendingUploads}>
                <FormLayout.Content>
                    <SifGuidePanel>
                        <p>
                            <AppText id="legeerklæringSteg.counsellorpanel.1" />
                        </p>
                        <p>
                            <AppText id="legeerklæringSteg.counsellorpanel.2" />
                        </p>
                    </SifGuidePanel>

                    <VedleggPanel<LegeerklæringFormValues>
                        name={LegeerklæringFormFields.vedlegg}
                        label={text('legeerklæringSteg.vedlegg.label')}
                        initialFiles={defaultValues[LegeerklæringFormFields.vedlegg]}
                        onVedleggEndret={() => lagre()}
                        uploadLaterURL={lenker.omsorgspengerEttersending}
                        otherFiles={samværsavtaleFiles}
                        validate={validateField(
                            LegeerklæringFormFields.vedlegg,
                            getVedleggValidator({ otherFiles: samværsavtaleFiles }),
                        )}
                        showPictureScanningGuide={true}
                        manglendeVedleggIder={manglendeVedleggIder}
                    />
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
