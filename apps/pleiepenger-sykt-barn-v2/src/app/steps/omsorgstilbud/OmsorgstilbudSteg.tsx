import { AppText, useAppIntl } from '@app/i18n';
import { OmsorgstilbudSøknadsdata } from '@app/types/OmsorgstilbudSoknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { TidsromSøknadsdata } from '@app/types/TidsromSoknadsdata';
import { Heading, ReadMore } from '@navikt/ds-react';
import { createSifFormComponents, SifInputGroup, useSifValidate, YesOrNo } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm, useStepData } from '@sif/soknad-app';
import { TidFasteUkedagerInput } from '@sif/soknad-forms';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { getDagensDatoIOslo, getDurationsInDateRange } from '@sif/utils';
import { getRequiredFieldValidator, getTimeValidator, getYesOrNoValidator } from '@sif/validation';
import { useEffect } from 'react';
import { Controller, useWatch } from 'react-hook-form';

import { OmsorgstilbudVeileder } from './info/OmsorgstilbudVeileder';
import {
    cleanupOmsorgstilbudFormValues,
    getErLiktHverUkeTekstVariant,
    getOmsorgstilbudPeriode,
    getOmsorgstilbudPeriodeType,
    harLangNokPeriodeForFastPlan,
    skalViseErLiktHverUke,
    toOmsorgstilbudFormValues,
    toOmsorgstilbudSøknadsdata,
    validateOmsorgstilbudFasteDager,
} from './omsorgstilbudStegUtils';
import { OmsorgstilbudVariert } from './OmsorgstilbudVariert';
import { OmsorgstilbudFormValues, OmsorgstilbudFremtidSvar } from './types';

const { RadioGroup, YesOrNoQuestion } = createSifFormComponents<OmsorgstilbudFormValues>();
const stepId = SøknadStepId.OMSORGSTILBUD;
const timePerDagValidator = getTimeValidator({
    max: { hours: 7, minutes: 30 },
    min: { hours: 0, minutes: 0 },
});

export const OmsorgstilbudSteg = () => {
    const { lagretData: tidsrom } = useStepData<TidsromSøknadsdata>(SøknadStepId.TIDSROM);
    return tidsrom ? <OmsorgstilbudStegContent tidsrom={tidsrom} /> : null;
};

const OmsorgstilbudStegContent = ({ tidsrom }: { tidsrom: TidsromSøknadsdata }) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('omsorgstilbudForm');
    const dagensDato = getDagensDatoIOslo();
    const periodeType = getOmsorgstilbudPeriodeType(tidsrom, dagensDato);
    const { methods, onSubmit } = useSøknadStepForm<OmsorgstilbudSøknadsdata, OmsorgstilbudFormValues>({
        stepId,
        toFormValues: (data) =>
            cleanupOmsorgstilbudFormValues(toOmsorgstilbudFormValues(data), periodeType, tidsrom, dagensDato),
        fromDraft: (draft) => cleanupOmsorgstilbudFormValues(draft, periodeType, tidsrom, dagensDato),
        toSøknadsdata: toOmsorgstilbudSøknadsdata,
    });
    const values = methods.watch();
    const harFortid = periodeType !== 'fremtid';
    const harFremtid = periodeType !== 'fortid';
    const periodeFortidOgFremtid = periodeType === 'fortidOgFremtid';
    const visTid = skalViseErLiktHverUke(values, periodeType);
    const inkluderFastPlan = harLangNokPeriodeForFastPlan(tidsrom);
    const visErLiktHverUke = visTid && inkluderFastPlan;
    const visEnkeltdager = visTid && (!inkluderFastPlan || values.erLiktHverUke === YesOrNo.NO);
    const omsorgstilbudPeriode = getOmsorgstilbudPeriode(tidsrom, values, dagensDato);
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

    useEffect(() => {
        const enkeltdager = methods.getValues('enkeltdager');
        if (enkeltdager) {
            methods.setValue('enkeltdager', getDurationsInDateRange(enkeltdager, omsorgstilbudPeriode));
        }
    }, [methods, omsorgstilbudPeriode.from, omsorgstilbudPeriode.to]);

    useEffect(() => {
        if (!visEnkeltdager) {
            methods.clearErrors('enkeltdager');
        }
        if (!visErLiktHverUke || values.erLiktHverUke !== YesOrNo.YES) {
            methods.clearErrors(['fasteDager', 'fasteDagerGruppe']);
        }
    }, [methods, visEnkeltdager, visErLiktHverUke, values.erLiktHverUke]);

    // Gruppefeltet endres aldri selv, så feilen må revalideres når dagene endres
    const fasteDager = useWatch({ control: methods.control, name: 'fasteDager' });
    useEffect(() => {
        if (methods.getFieldState('fasteDagerGruppe').error) {
            void methods.trigger('fasteDagerGruppe');
        }
    }, [methods, fasteDager]);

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
                                    validate={validateField('erIOmsorgstilbudFortid', getYesOrNoValidator())}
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
                                    validate={validateField('erIOmsorgstilbudFremtid', getRequiredFieldValidator())}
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
                                {periodeFortidOgFremtid && (
                                    <Heading level="2" size="medium" spacing>
                                        <AppText id="steg.omsorgstilbud.erLiktHverUke.spm.tittel" />
                                    </Heading>
                                )}
                                {periodeFortidOgFremtid &&
                                    values.erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.DO_NOT_KNOW &&
                                    values.erIOmsorgstilbudFortid === YesOrNo.YES && (
                                        <SifInfoCard>
                                            <AppText id="steg.omsorgstilbud.erIOmsorgstilbudFremtid.usikker" />
                                        </SifInfoCard>
                                    )}
                                {visEnkeltdager && (
                                    <FormLayout.Panel>
                                        <OmsorgstilbudVariert
                                            periode={omsorgstilbudPeriode}
                                            kunFremtid={periodeType === 'fremtid'}
                                        />
                                    </FormLayout.Panel>
                                )}
                                <YesOrNoQuestion
                                    name="erLiktHverUke"
                                    legend={text(`steg.omsorgstilbud.erLiktHverUke.spm.${erLiktHverUkeTekstVariant}`)}
                                    labels={{
                                        yes: text(`steg.omsorgstilbud.erLiktHverUke.yes.${erLiktHverUkeTekstVariant}`),
                                        no: text(`steg.omsorgstilbud.erLiktHverUke.no.${erLiktHverUkeTekstVariant}`),
                                    }}
                                    description={
                                        <ReadMore header={text('steg.omsorgstilbud.erLiktHverUke.info.tittel')}>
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
                                {values.erLiktHverUke === YesOrNo.YES && (
                                    <FormLayout.Panel bleedTop>
                                        <Controller
                                            name="fasteDagerGruppe"
                                            control={methods.control}
                                            rules={{
                                                validate: validateField('fasteDagerGruppe', () =>
                                                    validateOmsorgstilbudFasteDager(methods.getValues('fasteDager')),
                                                ),
                                            }}
                                            render={() => (
                                                <SifInputGroup<OmsorgstilbudFormValues>
                                                    name="fasteDagerGruppe"
                                                    legend={text(
                                                        periodeType === 'fremtid'
                                                            ? 'steg.omsorgstilbud.hvorMyeTidIOmsorgstilbud.kunFremtid'
                                                            : 'steg.omsorgstilbud.hvorMyeTidIOmsorgstilbud',
                                                    )}
                                                    description={
                                                        <AppText id="steg.omsorgstilbud.hvorMyeTidIOmsorgstilbud.description" />
                                                    }>
                                                    <TidFasteUkedagerInput<OmsorgstilbudFormValues>
                                                        name="fasteDager"
                                                        validateDag={(dag, value) =>
                                                            validateField('fasteDager', timePerDagValidator, {
                                                                dag,
                                                            })(value)
                                                        }
                                                        data-testid="fasteDager"
                                                    />
                                                </SifInputGroup>
                                            )}
                                        />
                                    </FormLayout.Panel>
                                )}
                            </>
                        )}
                    </FormLayout.Questions>
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
