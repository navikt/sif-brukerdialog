import { useAppContext } from '@app/context/AppContext';
import { AppText, useAppIntl } from '@app/i18n';
import getLenker from '@app/lenker';
import { BarnSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyLong, Heading } from '@navikt/ds-react';
import { createSifFormComponents, useSifValidate, YesOrNo } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSaveSøknadFormValues, useStepData } from '@sif/soknad-app';
import {
    AriaLiveRegion,
    ExternalLink,
    FormLayout,
    RegistrerteBarnListe,
    SifGuidePanel,
    SifInfoCard,
} from '@sif/soknad-ui/components';
import { getYesOrNoValidator } from '@sif/validation';
import { useForm } from 'react-hook-form';

import { toBarnFormValues, toBarnSøknadsdata } from './barnStegUtils';
import { BarnFormValues } from './types';

const { YesOrNoQuestion } = createSifFormComponents<BarnFormValues>();

const stepId = SøknadStepId.BARN;

export const BarnForm = () => {
    const { validateField } = useSifValidate('barnForm');
    const { text } = useAppIntl();
    const { registrerteBarn } = useAppContext();

    const { lagretData, commit, draftFormValues } = useStepData<BarnSøknadsdata, BarnFormValues>(stepId);
    const methods = useForm<BarnFormValues>({ defaultValues: draftFormValues ?? toBarnFormValues(lagretData) });
    useSaveSøknadFormValues(stepId, methods.getValues);

    const onSubmit = (data: BarnFormValues) => commit(toBarnSøknadsdata(data));

    const infoStemmer = methods.watch('informasjonStemmer');
    const harBarn = methods.watch('harBarn');

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit}>
                <FormLayout.Content>
                    <SifGuidePanel>
                        <AppText id="barnSteg.beskrivelse" />
                    </SifGuidePanel>
                    <FormLayout.Questions>
                        {registrerteBarn.length > 0 && (
                            <RegistrerteBarnListe
                                headingProps={{ size: 'small' }}
                                listetittel={text('barnSteg.registrerteBarn.tittel')}
                                registrerteBarn={registrerteBarn}
                            />
                        )}
                        {registrerteBarn.length === 0 ? (
                            <YesOrNoQuestion
                                name="harBarn"
                                useCards={true}
                                legend={text('barnSteg.spørsmål.ingenBarn')}
                                validate={validateField('harBarn', getYesOrNoValidator())}
                            />
                        ) : (
                            <YesOrNoQuestion
                                name="informasjonStemmer"
                                useCards={true}
                                legend={text('barnSteg.spørsmål.harBarn', {
                                    antallBarn: registrerteBarn.length,
                                })}
                                validate={validateField('informasjonStemmer', getYesOrNoValidator())}
                            />
                        )}
                        <AriaLiveRegion visible={harBarn === YesOrNo.YES || infoStemmer === YesOrNo.NO}>
                            <FormLayout.QuestionRelatedMessage>
                                <SifInfoCard>
                                    <Heading level="2" size="small" spacing>
                                        <AppText id="barnSteg.opplysninger.info.tittel" />
                                    </Heading>
                                    <BodyLong>
                                        <AppText
                                            id="barnSteg.opplysninger.info.text"
                                            values={{
                                                Lenke: (children) => (
                                                    <ExternalLink href={getLenker().skatteetatenForside}>
                                                        {children}
                                                    </ExternalLink>
                                                ),
                                            }}
                                        />
                                    </BodyLong>
                                </SifInfoCard>
                            </FormLayout.QuestionRelatedMessage>
                        </AriaLiveRegion>
                    </FormLayout.Questions>
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
