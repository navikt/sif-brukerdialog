import { AppText, useAppIntl } from '@app/i18n';
import { OmsorgstilbudSøknadsdata } from '@app/types/OmsorgstilbudSoknadsdata';
import { SøknadsperiodeSøknadsdata } from '@app/types/SøknadsperiodeSoknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyShort, Box, Heading, ReadMore } from '@navikt/ds-react';
import { createSifFormComponents, SifInputGroup, useSifValidate, YesOrNo } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm, useStepData } from '@sif/soknad-app';
import { TidFasteUkedagerInput, validateOmsorgstilbudFasteDager } from '@sif/soknad-forms';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { getDagensDatoIOslo } from '@sif/utils';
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
    const { lagretData: søknadsperiode } = useStepData<SøknadsperiodeSøknadsdata>(SøknadStepId.SOKNADSPERIODE);
    return søknadsperiode ? <OmsorgstilbudStegContent søknadsperiode={søknadsperiode} /> : null;
};

const OmsorgstilbudStegContent = ({ søknadsperiode }: { søknadsperiode: SøknadsperiodeSøknadsdata }) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('omsorgstilbudForm');
    const dagensDato = getDagensDatoIOslo();
    const periodeType = getOmsorgstilbudPeriodeType(søknadsperiode, dagensDato);
    const { methods, onSubmit } = useSøknadStepForm<OmsorgstilbudSøknadsdata, OmsorgstilbudFormValues>({
        stepId,
        toFormValues: (data) =>
            cleanupOmsorgstilbudFormValues(toOmsorgstilbudFormValues(data), søknadsperiode, dagensDato),
        fromDraft: (draft) => cleanupOmsorgstilbudFormValues(draft, søknadsperiode, dagensDato),
        toSøknadsdata: (values) =>
            toOmsorgstilbudSøknadsdata(cleanupOmsorgstilbudFormValues(values, søknadsperiode, dagensDato)),
    });
    const values = methods.watch();
    const harFortid = periodeType !== 'fremtid';
    const harFremtid = periodeType !== 'fortid';
    const periodeFortidOgFremtid = periodeType === 'fortidOgFremtid';
    const visTid = skalViseErLiktHverUke(values, periodeType);
    const inkluderFastPlan = harLangNokPeriodeForFastPlan(søknadsperiode);
    const visErLiktHverUke = visTid && inkluderFastPlan;
    const visEnkeltdager = visTid && (!inkluderFastPlan || values.erLiktHverUke === YesOrNo.NO);
    const omsorgstilbudPeriode = getOmsorgstilbudPeriode(søknadsperiode, values, dagensDato);
    const erLiktHverUkeTekstVariant = getErLiktHverUkeTekstVariant(values);
    const fremtidUsikker = values.erIOmsorgstilbudFremtid === OmsorgstilbudFremtidSvar.DO_NOT_KNOW;
    const visUsikkerMelding =
        fremtidUsikker && (values.erIOmsorgstilbudFortid === YesOrNo.NO || periodeType === 'fremtid');
    const visFasteDager = visErLiktHverUke && values.erLiktHverUke === YesOrNo.YES;

    // Skjulte felt valideres ikke, men feilene deres blir stående til neste innsending
    useEffect(() => {
        if (!visErLiktHverUke) {
            methods.clearErrors('erLiktHverUke');
        }
        if (!visEnkeltdager) {
            methods.clearErrors('enkeltdager');
        }
        if (!visFasteDager) {
            methods.clearErrors(['fasteDager', 'fasteDagerGruppe']);
        }
    }, [methods, visErLiktHverUke, visEnkeltdager, visFasteDager]);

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
                            <div>
                                {periodeFortidOgFremtid && (
                                    <>
                                        <Heading level="2" size="medium" spacing>
                                            <AppText id="steg.omsorgstilbud.erLiktHverUke.spm.tittel" />
                                        </Heading>
                                        {fremtidUsikker && values.erIOmsorgstilbudFortid === YesOrNo.YES && (
                                            <BodyShort>
                                                <AppText id="steg.omsorgstilbud.erIOmsorgstilbudFremtid.usikker" />
                                            </BodyShort>
                                        )}
                                    </>
                                )}
                                <FormLayout.Questions>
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
                                    {visFasteDager && (
                                        <FormLayout.Panel bleedTop>
                                            <Controller
                                                name="fasteDagerGruppe"
                                                control={methods.control}
                                                rules={{
                                                    validate: validateField('fasteDagerGruppe', () =>
                                                        validateOmsorgstilbudFasteDager(
                                                            methods.getValues('fasteDager'),
                                                        ),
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
                                                            <Box marginBlock="space-8 space-16">
                                                                <AppText id="steg.omsorgstilbud.hvorMyeTidIOmsorgstilbud.description" />
                                                            </Box>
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
                                </FormLayout.Questions>
                            </div>
                        )}
                        {visEnkeltdager && (
                            <FormLayout.Panel>
                                <OmsorgstilbudVariert
                                    periode={omsorgstilbudPeriode}
                                    kunFremtid={periodeType === 'fremtid'}
                                />
                            </FormLayout.Panel>
                        )}
                    </FormLayout.Questions>
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
