import { AppText, useAppIntl } from '@app/i18n';
import { getLenker } from '@app/lenker';
import {
    type LegeerklæringSøknadsdata,
    type OmBarnetSøknadsdata,
    type Søknadsdata,
    VedleggType,
} from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { List } from '@navikt/ds-react';
import { useManglendeVedlegg } from '@sif/api/k9-brukerdialog-prosessering';
import { createSifFormComponents, UploadedFile, useSifValidate, YesOrNo } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useMellomlagring, useSøknadsdata, useSøknadStepForm } from '@sif/soknad-app';
import { toUploadedFile, VedleggPanel } from '@sif/soknad-forms';
import { FormLayout, SifGuidePanel } from '@sif/soknad-ui/components';
import { getListValidator, getVedleggValidator, getYesOrNoValidator } from '@sif/validation';
import { useState } from 'react';

import { toLegeerklæringFormValues, toLegeerklæringSøknadsdata } from './legeerklaeringStegUtils';
import { LegeerklæringFormFields, LegeerklæringFormValues } from './types';

const stepId = SøknadStepId.LEGEERKLÆRING;
const { YesOrNoQuestion, CheckboxGroup } = createSifFormComponents<LegeerklæringFormValues>();

const getFødselsattest = (data: OmBarnetSøknadsdata | undefined) =>
    data?.type === 'annetBarnUtenFnr' ? data.fødselsattest.map(toUploadedFile) : [];

export const LegeerklæringSteg = () => {
    const { text, intl } = useAppIntl();
    const { validateField } = useSifValidate('legeerklæringForm');
    const søknadsdata = useSøknadsdata<Søknadsdata>();
    const fødselsattest = getFødselsattest(søknadsdata[SøknadStepId.OM_BARNET]);
    const { methods, onSubmit, defaultValues } = useSøknadStepForm<LegeerklæringSøknadsdata, LegeerklæringFormValues>({
        stepId,
        toFormValues: toLegeerklæringFormValues,
        toSøknadsdata: toLegeerklæringSøknadsdata,
        formOptions: { shouldUnregister: true },
    });
    const { lagre } = useMellomlagring();
    const vedlegg: UploadedFile[] = methods.watch(LegeerklæringFormFields.vedlegg) ?? [];
    const hasPendingUploads = vedlegg.some((file) => file.pending);
    const skalEttersendeVedlegg = methods.watch(LegeerklæringFormFields.skalEttersendeVedlegg) === YesOrNo.YES;
    // Låses ved første render. defaultValues endres når lagre() oppdaterer utkastet, og da skal sjekken ikke kjøres på nytt.
    const [initielleVedleggIder] = useState(() =>
        (defaultValues[LegeerklæringFormFields.vedlegg] ?? []).flatMap((file) => (file.info ? [file.info.id] : [])),
    );
    const { data: manglendeVedleggIder } = useManglendeVedlegg(initielleVedleggIder);

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit} submitDisabled={hasPendingUploads}>
                <FormLayout.Content>
                    <SifGuidePanel>
                        <p>
                            <AppText id="legeerklæringSteg.counsellorPanel.info.1" />
                        </p>
                        <p>
                            <AppText id="legeerklæringSteg.counsellorPanel.info.2.tittel" />
                        </p>
                        <List>
                            <List.Item>
                                <AppText id="legeerklæringSteg.counsellorPanel.info.2.1" />
                            </List.Item>
                            <List.Item>
                                <AppText id="legeerklæringSteg.counsellorPanel.info.2.2" />
                            </List.Item>
                        </List>
                        <p>
                            <AppText id="legeerklæringSteg.counsellorPanel.info.3" />
                        </p>
                    </SifGuidePanel>

                    <FormLayout.Questions>
                        <VedleggPanel<LegeerklæringFormValues>
                            name={LegeerklæringFormFields.vedlegg}
                            label={text('legeerklæringSteg.vedlegg.label')}
                            initialFiles={defaultValues[LegeerklæringFormFields.vedlegg]}
                            otherFiles={fødselsattest}
                            onVedleggEndret={() => lagre()}
                            uploadLaterURL={getLenker(intl.locale).ettersend}
                            validate={validateField(
                                LegeerklæringFormFields.vedlegg,
                                getVedleggValidator({ otherFiles: fødselsattest }),
                            )}
                            showPictureScanningGuide
                            manglendeVedleggIder={manglendeVedleggIder}
                        />

                        <YesOrNoQuestion
                            name={LegeerklæringFormFields.skalEttersendeVedlegg}
                            legend={text('legeerklæringSteg.skalEttersendeVedlegg.spm')}
                            validate={validateField(
                                LegeerklæringFormFields.skalEttersendeVedlegg,
                                getYesOrNoValidator(),
                            )}
                        />

                        {skalEttersendeVedlegg && (
                            <CheckboxGroup
                                name={LegeerklæringFormFields.vedleggSomSkalEttersendes}
                                legend={text('legeerklæringSteg.vedleggSomSkalEttersendes.spm')}
                                checkboxes={[
                                    {
                                        label: text(`vedleggType.${VedleggType.LEGEERKLÆRING}`),
                                        value: VedleggType.LEGEERKLÆRING,
                                    },
                                    {
                                        label: text(`vedleggType.${VedleggType.KURSINFORMASJON}`),
                                        value: VedleggType.KURSINFORMASJON,
                                    },
                                    {
                                        label: text(`vedleggType.${VedleggType.ANNET}`),
                                        value: VedleggType.ANNET,
                                    },
                                ]}
                                validate={validateField(
                                    LegeerklæringFormFields.vedleggSomSkalEttersendes,
                                    getListValidator({ required: true }),
                                )}
                            />
                        )}
                    </FormLayout.Questions>
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
