import { AppText, useAppIntl } from '@app/i18n';
import { OmsorgstilbudSøknadsdata } from '@app/types/OmsorgstilbudSoknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { TidsromSøknadsdata } from '@app/types/TidsromSoknadsdata';
import { Heading, ReadMore } from '@navikt/ds-react';
import { createSifFormComponents, useSifValidate, YesOrNo } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm, useStepData } from '@sif/soknad-app';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { getDagensDatoIOslo } from '@sif/utils';
import { getRequiredFieldValidator, getYesOrNoValidator } from '@sif/validation';
import { useEffect } from 'react';

import { OmsorgstilbudVeileder } from './info/OmsorgstilbudVeileder';
import {
    cleanupOmsorgstilbudFormValues,
    getErLiktHverUkeTekstVariant,
    getOmsorgstilbudPeriodeType,
    harLangNokPeriodeForFastPlan,
    skalViseErLiktHverUke,
    toOmsorgstilbudFormValues,
    toOmsorgstilbudSøknadsdata,
} from './omsorgstilbudStegUtils';
import { OmsorgstilbudFormValues, OmsorgstilbudFremtidSvar } from './types';

const { RadioGroup, YesOrNoQuestion } = createSifFormComponents<OmsorgstilbudFormValues>();
const stepId = SøknadStepId.OMSORGSTILBUD;

export const OmsorgstilbudSteg = () => {
    const { lagretData: tidsrom } = useStepData<TidsromSøknadsdata>(SøknadStepId.TIDSROM);
    return tidsrom ? <OmsorgstilbudStegContent tidsrom={tidsrom} /> : null;
};

const OmsorgstilbudStegContent = ({ tidsrom }: { tidsrom: TidsromSøknadsdata }) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('omsorgstilbudForm');
    const periodeType = getOmsorgstilbudPeriodeType(tidsrom, getDagensDatoIOslo());
    const { methods, onSubmit } = useSøknadStepForm<OmsorgstilbudSøknadsdata, OmsorgstilbudFormValues>({
        stepId,
        toFormValues: (data) => cleanupOmsorgstilbudFormValues(toOmsorgstilbudFormValues(data), periodeType),
        fromDraft: (draft) => cleanupOmsorgstilbudFormValues(draft, periodeType),
        toSøknadsdata: toOmsorgstilbudSøknadsdata,
    });
    const values = methods.watch();
    const harFortid = periodeType !== 'fremtid';
    const harFremtid = periodeType !== 'fortid';
    const periodeFortidOgFremtid = periodeType === 'fortidOgFremtid';
    const visErLiktHverUke =
        skalViseErLiktHverUke(values, periodeType) && harLangNokPeriodeForFastPlan(tidsrom);
    const erLiktHverUkeTekstVariant = getErLiktHverUkeTekstVariant(values);
    const visUsikkerMelding =
        values.erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.DO_NOT_KNOW &&
        values.erIOmsorgstilbudFortid !== YesOrNo.YES;

    useEffect(() => {
        if (!visErLiktHverUke) {
            methods.setValue('erLiktHverUke', undefined);
            methods.clearErrors('erLiktHverUke');
        }
    }, [methods, visErLiktHverUke]);

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit}>
                <FormLayout.Content>
                    <OmsorgstilbudVeileder />
                    <FormLayout.Questions>
                        {harFortid && (
                            <div>
                                {periodeFortidOgFremtid && (
                                    <Heading level="2" size="medium" spacing>
                                        <AppText id="steg.omsorgstilbud.erIOmsorgstilbudFortid" />
                                    </Heading>
                                )}
                                <YesOrNoQuestion
                                    name="erIOmsorgstilbudFortid"
                                    legend={text(
                                        periodeFortidOgFremtid
                                            ? 'steg.omsorgstilbud.erIOmsorgstilbudFortid.spm'
                                            : 'steg.omsorgstilbud.erIOmsorgstilbudKunFortid.spm',
                                    )}
                                    labels={{ yes: text('steg.omsorgstilbud.svar.ja') }}
                                    validate={validateField(
                                        'erIOmsorgstilbudFortid',
                                        getYesOrNoValidator(),
                                    )}
                                />
                            </div>
                        )}
                        {harFremtid && (
                            <div>
                                {periodeFortidOgFremtid && (
                                    <Heading level="2" size="medium" spacing>
                                        <AppText id="steg.omsorgstilbud.erIOmsorgstilbudFremtid" />
                                    </Heading>
                                )}
                                <RadioGroup
                                    name="erIOmsorgstilbudFremtid"
                                    legend={text(
                                        periodeFortidOgFremtid
                                            ? 'steg.omsorgstilbud.erIOmsorgstilbudFremtid.spm'
                                            : 'steg.omsorgstilbud.erIOmsorgstilbudKunFremtid.spm',
                                    )}
                                    radios={[
                                        {
                                            label: text('steg.omsorgstilbud.svar.ja'),
                                            value: OmsorgstilbudFremtidSvar.YES,
                                        },
                                        {
                                            label: text('steg.omsorgstilbud.svar.nei'),
                                            value: OmsorgstilbudFremtidSvar.NO,
                                        },
                                        {
                                            label: text('steg.omsorgstilbud.svar.usikker'),
                                            value: OmsorgstilbudFremtidSvar.DO_NOT_KNOW,
                                        },
                                    ]}
                                    validate={validateField(
                                        'erIOmsorgstilbudFremtid',
                                        getRequiredFieldValidator(),
                                    )}
                                />
                            </div>
                        )}
                        {visUsikkerMelding && (
                            <FormLayout.QuestionRelatedMessage>
                                <SifInfoCard>
                                    <AppText id="steg.omsorgstilbud.erIOmsorgstilbudFremtid.neiUsikker" />
                                </SifInfoCard>
                            </FormLayout.QuestionRelatedMessage>
                        )}
                        {visErLiktHverUke && (
                            <>
                                {periodeFortidOgFremtid &&
                                    values.erIOmsorgstilbudFremtid ===
                                        OmsorgstilbudFremtidSvar.DO_NOT_KNOW &&
                                    values.erIOmsorgstilbudFortid === YesOrNo.YES && (
                                        <SifInfoCard>
                                            <AppText id="steg.omsorgstilbud.erIOmsorgstilbudFremtid.usikker" />
                                        </SifInfoCard>
                                    )}
                                <YesOrNoQuestion
                                    name="erLiktHverUke"
                                    legend={text(
                                        `steg.omsorgstilbud.erLiktHverUke.spm.${erLiktHverUkeTekstVariant}`,
                                    )}
                                    labels={{
                                        yes: text(
                                            `steg.omsorgstilbud.erLiktHverUke.yes.${erLiktHverUkeTekstVariant}`,
                                        ),
                                        no: text(
                                            `steg.omsorgstilbud.erLiktHverUke.no.${erLiktHverUkeTekstVariant}`,
                                        ),
                                    }}
                                    description={
                                        <ReadMore
                                            header={text('steg.omsorgstilbud.erLiktHverUke.info.tittel')}>
                                            <p>
                                                <AppText id="steg.omsorgstilbud.erLiktHverUke.info.1" />
                                            </p>
                                            <p>
                                                <AppText id="steg.omsorgstilbud.erLiktHverUke.info.2" />
                                            </p>
                                        </ReadMore>
                                    }
                                    validate={validateField('erLiktHverUke', getYesOrNoValidator())}
                                />
                            </>
                        )}
                    </FormLayout.Questions>
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
