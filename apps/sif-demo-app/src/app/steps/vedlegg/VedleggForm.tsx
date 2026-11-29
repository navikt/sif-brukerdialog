import { useAppIntl } from '@app/i18n';
import { VedleggSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { UploadedFile } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useMellomlagring, useSøknadStepForm } from '@sif/soknad-app';
import { VedleggPanel } from '@sif/soknad-forms';

import { VedleggFormFields, VedleggFormValues } from './types';
import { toVedleggFormValues, toVedleggSøknadsdata } from './vedleggStegUtils';

const stepId = SøknadStepId.VEDLEGG;

export const VedleggForm = () => {
    const { text } = useAppIntl();

    const { methods, onSubmit, defaultValues } = useSøknadStepForm<VedleggSøknadsdata, VedleggFormValues>({
        stepId,
        toFormValues: toVedleggFormValues,
        toSøknadsdata: toVedleggSøknadsdata,
    });
    const initialVedlegg = defaultValues[VedleggFormFields.vedlegg];

    const { lagre } = useMellomlagring();
    const vedlegg: UploadedFile[] = methods.watch(VedleggFormFields.vedlegg) ?? [];
    const hasPendingUploads = vedlegg.some((file) => file.pending);

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm
                stepId={stepId}
                methods={methods}
                onSubmit={onSubmit}
                isPending={false}
                submitDisabled={hasPendingUploads}>
                <VedleggPanel<VedleggFormValues>
                    name={VedleggFormFields.vedlegg}
                    initialFiles={initialVedlegg}
                    onVedleggEndret={() => lagre()}
                    label={text('vedleggSteg.vedlegg.label')}
                    showPictureScanningGuide={true}
                />
            </SøknadStepForm>
        </SøknadStep>
    );
};
