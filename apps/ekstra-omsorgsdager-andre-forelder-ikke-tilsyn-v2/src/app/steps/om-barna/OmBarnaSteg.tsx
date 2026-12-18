import { BarnListAndDialog } from '@app/components/barn-dialog/BarnListAndDialog';
import { useAppContext } from '@app/context/AppContext';
import { AppText, useAppIntl } from '@app/i18n';
import type { OmBarnaSøknadsdata, Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyShort, Heading } from '@navikt/ds-react';
import { SøknadStep, SøknadStepForm, useMellomlagring, useSøknadsdata, useSøknadStepForm } from '@sif/soknad-app';
import { FormLayout, RegistrerteBarnListe, SifInfoCard } from '@sif/soknad-ui/components';

import { toOmBarnaFormValues, toOmBarnaSøknadsdata } from './omBarnaStegUtils';
import type { OmBarnaFormValues } from './types';

const stepId = SøknadStepId.OM_BARNA;

export const OmBarnaSteg = () => {
    const { søker, registrerteBarn } = useAppContext();
    const { text } = useAppIntl();
    const { lagre } = useMellomlagring(stepId);
    const søknadsdata = useSøknadsdata<Søknadsdata>();
    const { methods, onSubmit } = useSøknadStepForm<OmBarnaSøknadsdata, OmBarnaFormValues>({
        stepId,
        toFormValues: toOmBarnaFormValues,
        toSøknadsdata: toOmBarnaSøknadsdata,
    });
    const andreBarn = methods.watch('andreBarn') ?? [];
    const harBarn = registrerteBarn.length > 0 || andreBarn.length > 0;

    const onAndreBarnChange = (barn: OmBarnaFormValues['andreBarn']) => {
        methods.setValue('andreBarn', barn, { shouldDirty: true });
        void lagre();
    };

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit} submitDisabled={!harBarn}>
                <FormLayout.Content>
                    <FormLayout.Questions>
                        {registrerteBarn.length > 0 && (
                            <RegistrerteBarnListe
                                listetittel={text('step.omBarna.listHeader.registrerteBarn')}
                                registrerteBarn={registrerteBarn}
                            />
                        )}
                        <div>
                            <Heading level="2" size="small" spacing={true}>
                                {text(
                                    andreBarn.length === 0
                                        ? 'step.omBarna.spm.andreBarn'
                                        : 'step.omBarna.spm.flereBarn',
                                )}
                            </Heading>
                            <BodyShort>
                                <AppText id="step.omBarna.info.spm.text" />
                            </BodyShort>
                        </div>
                        <div>
                            {andreBarn.length > 0 && (
                                <Heading level="2" size="small" spacing={true}>
                                    {text('step.omBarna.listDialog.listTitle')}
                                </Heading>
                            )}
                            <BarnListAndDialog
                                barn={andreBarn}
                                addButtonLabel={text('step.omBarna.listDialog.knapplabel')}
                                disallowedFødselsnumre={[
                                    søker.fødselsnummer,
                                    søknadsdata[SøknadStepId.OM_ANNEN_FORELDER]?.fnr ?? '',
                                    ...andreBarn.map((barn) => barn.fnr),
                                ].filter(Boolean)}
                                onChange={onAndreBarnChange}
                            />
                        </div>
                    </FormLayout.Questions>
                    {!harBarn && <SifInfoCard variant="warning">{text('step.omBarna.info.ingenbarn.2')}</SifInfoCard>}
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
