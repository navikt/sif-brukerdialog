import type { KursSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BriefcaseIcon, Buildings3Icon } from '@navikt/aksel-icons';
import { BodyLong, Box, Heading, HGrid, Link, List, Loader, ReadMore, Show, VStack } from '@navikt/ds-react';
import { useArbeidsgivere } from '@sif/api/k9-brukerdialog-prosessering';
import { SifInputGroup, useSifValidate, YesOrNo } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useMellomlagring, useSøknadStepForm, useStepData } from '@sif/soknad-app';
import { OpptjeningUtlandListAndDialog, UtenlandskNæringListAndDialog, VirksomhetFormAndInfo } from '@sif/soknad-forms';
import { FormLayout, SifAlert, SifGuidePanel, SifInfoCard } from '@sif/soknad-ui/components';
import {
    dateToISODate,
    getDate1YearAgo,
    getDate1YearFromNow,
    getDateToday,
    type ISODate,
    ISODateToDate,
    typedIntlHelper,
} from '@sif/utils';
import {
    getDateValidator,
    getListValidator,
    getNumberValidator,
    getRequiredFieldValidator,
    getYesOrNoValidator,
} from '@sif/validation';
import { useEffect, useRef } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { useIntl } from 'react-intl';

import { Datepicker, NumberInput, YesOrNoQuestion } from './arbeidssituasjonFormComponents';
import {
    cleanupArbeidssituasjonFormValues,
    erFrilanserISøknadsperiode,
    skalViseVerneplikt,
    syncArbeidsgivere,
    toArbeidssituasjonFormValues,
    toArbeidssituasjonSøknadsdata,
} from './arbeidssituasjonStegUtils';
import { arbeidssituasjonStegMessages_nb } from './i18n/nb';
import type { ArbeidssituasjonFormValues } from './types';

const stepId = SøknadStepId.ARBEIDSSITUASJON;
const useStepIntl = () => typedIntlHelper<keyof typeof arbeidssituasjonStegMessages_nb>(useIntl());

const skattArbeidUrl = (locale: string) =>
    locale === 'nn'
        ? 'https://www.skatteetaten.no/nn/skjema/mine-inntekter-og-arbeidsforhold/'
        : 'https://www.skatteetaten.no/skjema/mine-inntekter-og-arbeidsforhold/';
const skattNæringUrl =
    'https://www.skatteetaten.no/person/skatt/hjelp-til-riktig-skatt/arbeid-trygd-og-pensjon/hobby-ekstrainntekt-og-smajobber/lonnsarbeid-i-hjemmet/lonn-betalt-over-60-000/naringsdrivende-oppdragstakere';

const normalTimerValidator = getNumberValidator({ required: true, min: 0.01, max: 100 });
const femtiÅrSiden = () => {
    const dato = ISODateToDate(getDateToday());
    dato.setFullYear(dato.getFullYear() - 50);
    return dateToISODate(dato);
};

const NormalTimerHjelp = ({
    type,
}: {
    type: 'arbeidsforhold.ansatt' | 'arbeidsforhold.frilanser' | 'arbeidsforhold.selvstendig';
}) => {
    const { text } = useStepIntl();
    return (
        <ReadMore header={text('arbeidsforhold.normalTimer.info.tittel')}>
            <BodyLong>{text(`${type}.normalTimer.info`)}</BodyLong>
            <List>
                <List.Item>{text('arbeidsforhold.normalTimer.info.list.item.1')}</List.Item>
                <List.Item>{text('arbeidsforhold.normalTimer.info.list.item.2')}</List.Item>
            </List>
            <ReadMore header={text('arbeidsforhold.normalTimer.info.turnus.tittel')}>
                <BodyLong>{text('arbeidsforhold.normalTimer.info.turnus.avsnitt.1')}</BodyLong>
                <BodyLong>{text('arbeidsforhold.normalTimer.info.turnus.avsnitt.2')}</BodyLong>
                <BodyLong>{text('arbeidsforhold.normalTimer.info.turnus.avsnitt.3')}</BodyLong>
                <BodyLong>{text('arbeidsforhold.normalTimer.info.turnus.avsnitt.4')}</BodyLong>
                <BodyLong>{text('arbeidsforhold.normalTimer.info.turnus.avsnitt.4a')}</BodyLong>
                <BodyLong>{text('arbeidsforhold.normalTimer.info.turnus.avsnitt.4b')}</BodyLong>
                <BodyLong>{text('arbeidsforhold.normalTimer.info.turnus.avsnitt.5')}</BodyLong>
            </ReadMore>
            <ReadMore header={text('arbeidsforhold.normalTimer.info.varierende.tittel')}>
                {[
                    'arbeidsforhold.normalTimer.info.varierende.avsnitt.1',
                    'arbeidsforhold.normalTimer.info.varierende.avsnitt.2',
                    'arbeidsforhold.normalTimer.info.varierende.avsnitt.3',
                    'arbeidsforhold.normalTimer.info.varierende.avsnitt.4',
                    'arbeidsforhold.normalTimer.info.varierende.avsnitt.5',
                    'arbeidsforhold.normalTimer.info.varierende.avsnitt.6',
                ].map((key) => (
                    <BodyLong key={key}>{text(key as keyof typeof arbeidssituasjonStegMessages_nb)}</BodyLong>
                ))}
            </ReadMore>
            {type === 'arbeidsforhold.ansatt' && (
                <ReadMore header={text('arbeidsforhold.normalTimer.info.utbetalingFraNAV.tittel')}>
                    <BodyLong>{text('arbeidsforhold.normalTimer.info.utbetalingFraNAV.avsnitt.1')}</BodyLong>
                </ReadMore>
            )}
        </ReadMore>
    );
};

const AnsattSeksjon = ({ feilet }: { feilet: boolean }) => {
    const { text } = useStepIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { watch } = useFormContext<ArbeidssituasjonFormValues>();
    const forhold = watch('ansatt_arbeidsforhold') ?? [];

    return (
        <FormLayout.Section title={text('steg.arbeidssituasjon.arbeidsgivere.tittel')}>
            <VStack gap="space-24">
                {feilet ? (
                    <SifInfoCard>
                        <Heading level="3" size="small" spacing>
                            {text('hentArbeidsforholdFeiletInfo.tittel')}
                        </Heading>
                        <BodyLong>{text('hentArbeidsforholdFeiletInfo.tekst.1')}</BodyLong>
                        <BodyLong>{text('hentArbeidsforholdFeiletInfo.tekst.2')}</BodyLong>
                        <BodyLong>{text('hentArbeidsforholdFeiletInfo.tekst.3')}</BodyLong>
                    </SifInfoCard>
                ) : (
                    <VStack gap="space-8">
                        <BodyLong>
                            {forhold.length > 0
                                ? text('steg.arbeidssituasjon.veileder.medArbeidsgiver', {
                                      antall: forhold.length,
                                  })
                                : text('steg.arbeidssituasjon.veileder.ingenArbeidsgiverFunnet')}
                        </BodyLong>
                        <ReadMore header={text('steg.arbeidssituasjon.veileder.manglerDetArbeidsgiver.header')}>
                            <BodyLong>{text('steg.arbeidssituasjon.veileder.manglerDetArbeidsgiver')}</BodyLong>
                        </ReadMore>
                    </VStack>
                )}
                {forhold.map((item, index) => {
                    const navn = item.arbeidsgiver.navn;
                    const avsluttet = item.erAnsatt === YesOrNo.NO;
                    return (
                        <FormLayout.Panel key={item.arbeidsgiver.id} padding="space-16">
                            <HGrid columns="auto 1fr" gap="space-12">
                                <Show above="md">
                                    <Buildings3Icon fontSize="1.75rem" aria-hidden />
                                </Show>
                                <Box>
                                    <Heading level="3" size="small" spacing>
                                        {navn}
                                    </Heading>
                                    <FormLayout.Questions>
                                        <YesOrNoQuestion
                                            name={`ansatt_arbeidsforhold.${index}.erAnsatt`}
                                            legend={text('arbeidsforhold.erAnsatt.spm', { navn })}
                                            validate={validateField('arbeidsforhold.erAnsatt', getYesOrNoValidator(), {
                                                navn,
                                            })}
                                        />
                                        {avsluttet && (
                                            <SifInfoCard>{text('arbeidsforhold.ikkeAnsatt.info')}</SifInfoCard>
                                        )}
                                        {item.erAnsatt && (
                                            <NumberInput
                                                name={`ansatt_arbeidsforhold.${index}.jobberNormaltTimer`}
                                                label={text(
                                                    avsluttet
                                                        ? 'arbeidsforhold.jobberNormaltTimer.avsluttet.spm'
                                                        : 'arbeidsforhold.jobberNormaltTimer.spm',
                                                    { navn },
                                                )}
                                                description={<NormalTimerHjelp type="arbeidsforhold.ansatt" />}
                                                maxLength={5}
                                                validate={validateField(
                                                    'arbeidsforhold.jobberNormaltTimer',
                                                    normalTimerValidator,
                                                    {
                                                        navn,
                                                        jobber: avsluttet
                                                            ? text('arbeidsforhold.part.jobbet')
                                                            : text('arbeidsforhold.part.jobber'),
                                                        hvor: text('arbeidsforhold.part.hosArbeidsgiver', {
                                                            navn,
                                                        }),
                                                        min: 0.01,
                                                        max: 100,
                                                    },
                                                )}
                                            />
                                        )}
                                    </FormLayout.Questions>
                                </Box>
                            </HGrid>
                        </FormLayout.Panel>
                    );
                })}
            </VStack>
        </FormLayout.Section>
    );
};

const FrilansSeksjon = ({ fraOgMed, tilOgMed }: { fraOgMed: string; tilOgMed: string }) => {
    const { text, locale } = useStepIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { watch } = useFormContext<ArbeidssituasjonFormValues>();
    const frilans = watch('frilans');
    const frilansoppdrag = watch('frilansoppdrag') ?? [];
    const harFrilansoppdrag = frilansoppdrag.length > 0;
    const avsluttet = frilans?.jobberFortsattSomFrilans === YesOrNo.NO;
    const aktiv = frilans && erFrilanserISøknadsperiode({ fraOgMed, tilOgMed }, frilans, frilansoppdrag);
    const visDetaljer = frilans?.harHattInntektSomFrilanser === YesOrNo.YES || harFrilansoppdrag;

    return (
        <FormLayout.Section title={text('steg.arbeidssituasjon.frilanser.tittel')}>
            <FormLayout.Questions>
                {harFrilansoppdrag ? (
                    <FormLayout.Panel padding="space-16">
                        <HGrid columns="auto 1fr" gap="space-12">
                            <Show above="md">
                                <BriefcaseIcon fontSize="1.75rem" aria-hidden />
                            </Show>
                            <Box>
                                <Heading level="3" size="small" spacing>
                                    {text('frilansoppdragInfo.tittel')}
                                </Heading>
                                <List>
                                    {frilansoppdrag.map((oppdrag) => (
                                        <List.Item key={oppdrag.id}>{oppdrag.navn}</List.Item>
                                    ))}
                                </List>
                                <BodyLong>{text('frilansoppdragInfo.tekst')}</BodyLong>
                            </Box>
                        </HGrid>
                    </FormLayout.Panel>
                ) : (
                    <YesOrNoQuestion
                        name="frilans.harHattInntektSomFrilanser"
                        legend={text('frilanser.harDuHattInntekt.spm')}
                        description={
                            <ReadMore header={text('frilanser.hjelpetekst.spm')}>
                                <BodyLong>
                                    {text('frilanser.hjelpetekst')}{' '}
                                    <Link href={skattArbeidUrl(locale)} target="_blank" rel="noopener noreferrer">
                                        {text('frilanser.hjelpetekst.skatteetatenLenke')}
                                    </Link>
                                </BodyLong>
                                <Heading level="3" size="xsmall" spacing>
                                    {text('frilanser.hjelpetekst.2.heading')}
                                </Heading>
                                <BodyLong>{text('frilanser.hjelpetekst.2')}</BodyLong>
                            </ReadMore>
                        }
                        validate={validateField('frilans.harHattInntektSomFrilanser', getYesOrNoValidator())}
                    />
                )}
                {visDetaljer && (
                    <FormLayout.Panel bleedTop>
                        <FormLayout.Questions>
                            <Datepicker
                                name="frilans.startdato"
                                label={text('frilanser.nårStartet.spm')}
                                minDate={femtiÅrSiden()}
                                maxDate={getDateToday()}
                                validate={validateField('frilans.startdato', (value: string) => {
                                    const error = getDateValidator({
                                        required: true,
                                        max: ISODateToDate(getDateToday()),
                                    })(value);
                                    return error ?? (value > tilOgMed ? 'startetEtterSøknadsperiode' : undefined);
                                })}
                            />
                            <YesOrNoQuestion
                                name="frilans.jobberFortsattSomFrilans"
                                legend={text('frilanser.jobberFortsatt.spm')}
                                validate={validateField('frilans.jobberFortsattSomFrilans', getYesOrNoValidator())}
                            />
                            {avsluttet && (
                                <Datepicker
                                    name="frilans.sluttdato"
                                    label={text('frilanser.nårSluttet.spm')}
                                    minDate={frilans?.startdato as ISODate | undefined}
                                    maxDate={getDateToday()}
                                    validate={validateField('frilans.sluttdato', (value: string) => {
                                        const error = getDateValidator({
                                            required: true,
                                            min: frilans?.startdato
                                                ? ISODateToDate(frilans.startdato as ISODate)
                                                : undefined,
                                            max: ISODateToDate(getDateToday()),
                                        })(value);
                                        if (error) {
                                            return error;
                                        }
                                        return !harFrilansoppdrag && value < fraOgMed
                                            ? 'sluttetFørSøknadsperiode'
                                            : undefined;
                                    })}
                                />
                            )}
                            {aktiv && (
                                <NumberInput
                                    name="frilans.jobberNormaltTimer"
                                    label={text(
                                        avsluttet
                                            ? 'frilanser.jobberNormaltTimer.avsluttet.spm'
                                            : 'frilanser.jobberNormaltTimer.spm',
                                    )}
                                    description={<NormalTimerHjelp type="arbeidsforhold.frilanser" />}
                                    maxLength={5}
                                    validate={validateField('arbeidsforhold.jobberNormaltTimer', normalTimerValidator, {
                                        jobber: text(
                                            avsluttet ? 'arbeidsforhold.part.jobbet' : 'arbeidsforhold.part.jobber',
                                        ),
                                        hvor: text('arbeidsforhold.part.som.FRILANSER'),
                                        min: 0.01,
                                        max: 100,
                                    })}
                                />
                            )}
                        </FormLayout.Questions>
                    </FormLayout.Panel>
                )}
            </FormLayout.Questions>
        </FormLayout.Section>
    );
};

const SelvstendigSeksjon = ({ fraOgMed, tilOgMed }: { fraOgMed: string; tilOgMed: string }) => {
    const { text } = useStepIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { control, watch } = useFormContext<ArbeidssituasjonFormValues>();
    const { lagre } = useMellomlagring();
    const selvstendig = watch('selvstendig');
    const harSvartFlere =
        selvstendig?.harFlereVirksomheter === YesOrNo.YES || selvstendig?.harFlereVirksomheter === YesOrNo.NO;

    return (
        <FormLayout.Section title={text('steg.arbeidssituasjon.sn.tittel')}>
            <FormLayout.Questions>
                <YesOrNoQuestion
                    name="selvstendig.harHattInntektSomSN"
                    legend={text('selvstendig.harDuHattInntekt.spm')}
                    description={
                        <ReadMore header={text('selvstendig.harDuHattInntekt.hjelpetekst.tittel')}>
                            {text('selvstendig.harDuHattInntekt.hjelpetekst')}{' '}
                            <Link href={skattNæringUrl} target="_blank" rel="noopener noreferrer">
                                {text('selvstendig.harDuHattInntekt.hjelpetekst.snSkatteetatenLenke')}
                            </Link>
                        </ReadMore>
                    }
                    validate={validateField('selvstendig.harHattInntektSomSN', getYesOrNoValidator())}
                />
                {selvstendig?.harHattInntektSomSN === YesOrNo.YES && (
                    <FormLayout.Panel bleedTop>
                        <FormLayout.Questions>
                            <YesOrNoQuestion
                                name="selvstendig.harFlereVirksomheter"
                                legend={text('selvstendig.harFlereVirksomheter.spm')}
                                validate={validateField('selvstendig.harFlereVirksomheter', getYesOrNoValidator())}
                            />
                            {selvstendig.harFlereVirksomheter === YesOrNo.YES && (
                                <SifInfoCard>{text('selvstendig.veileder.flereAktiveVirksomheter')}</SifInfoCard>
                            )}
                            {harSvartFlere && (
                                <Controller
                                    name="selvstendig.virksomhet"
                                    control={control}
                                    rules={{
                                        validate: validateField('selvstendig.virksomhet', (virksomhet) => {
                                            const error = getRequiredFieldValidator()(virksomhet);
                                            if (error) {
                                                return error;
                                            }
                                            if (virksomhet?.tom && virksomhet.tom < fraOgMed) {
                                                return 'sluttetFørSøknadsperiode';
                                            }
                                            if (virksomhet?.fom && virksomhet.fom > tilOgMed) {
                                                return 'startetEtterSøknadsperiode';
                                            }
                                        }),
                                    }}
                                    render={({ field }) => (
                                        <SifInputGroup
                                            name="selvstendig.virksomhet"
                                            legend={text('selvstendig.infoDialog.infoTittel')}>
                                            <VirksomhetFormAndInfo
                                                virksomhet={selvstendig.virksomhet}
                                                harFlereVirksomheter={selvstendig.harFlereVirksomheter === YesOrNo.YES}
                                                labels={{
                                                    addLabel: text('selvstendig.infoDialog.registrerKnapp'),
                                                    editLabel: text('selvstendig.infoDialog.endreKnapp'),
                                                    deleteLabel: text('selvstendig.infoDialog.fjernKnapp'),
                                                }}
                                                onChange={(virksomhet) => {
                                                    field.onChange(virksomhet);
                                                    void lagre();
                                                }}
                                            />
                                        </SifInputGroup>
                                    )}
                                />
                            )}
                            {selvstendig.virksomhet && (
                                <NumberInput
                                    name="selvstendig.jobberNormaltTimer"
                                    label={text('sn.arbeidsforhold.spm')}
                                    description={<NormalTimerHjelp type="arbeidsforhold.selvstendig" />}
                                    maxLength={5}
                                    validate={validateField('arbeidsforhold.jobberNormaltTimer', normalTimerValidator, {
                                        jobber: text('arbeidsforhold.part.jobber'),
                                        hvor: text('arbeidsforhold.part.som.SELVSTENDIG'),
                                        min: 0.01,
                                        max: 100,
                                    })}
                                />
                            )}
                        </FormLayout.Questions>
                    </FormLayout.Panel>
                )}
            </FormLayout.Questions>
        </FormLayout.Section>
    );
};

const UtlandSeksjon = () => {
    const { text } = useStepIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { control, watch } = useFormContext<ArbeidssituasjonFormValues>();
    const { lagre } = useMellomlagring();
    const [harOpptjeningUtland, harUtenlandskNæring] = watch(['harOpptjeningUtland', 'harUtenlandskNæring']);

    return (
        <FormLayout.Section title={text('steg.arbeidssituasjon.opptjeningUtland.tittel')}>
            <FormLayout.Questions>
                <YesOrNoQuestion
                    name="harOpptjeningUtland"
                    legend={text('steg.arbeidssituasjon.opptjeningUtland.spm')}
                    validate={validateField('harOpptjeningUtland', getYesOrNoValidator())}
                />
                {harOpptjeningUtland === YesOrNo.YES && (
                    <Controller
                        name="opptjeningUtland"
                        control={control}
                        defaultValue={[]}
                        rules={{
                            validate: validateField('opptjeningUtland', getListValidator({ required: true })),
                        }}
                        render={({ field }) => (
                            <SifInputGroup
                                name="opptjeningUtland"
                                legend={text('steg.arbeidssituasjon.opptjeningUtland.listTitle')}>
                                <OpptjeningUtlandListAndDialog
                                    opptjeninger={field.value}
                                    minDate={getDate1YearAgo()}
                                    maxDate={getDate1YearFromNow()}
                                    addButtonLabel={text('steg.arbeidssituasjon.opptjeningUtland.addLabel')}
                                    onChange={(items) => {
                                        field.onChange(items);
                                        void lagre();
                                    }}
                                />
                            </SifInputGroup>
                        )}
                    />
                )}
                <YesOrNoQuestion
                    name="harUtenlandskNæring"
                    legend={text('steg.arbeidssituasjon.utenlandskNæring.spm')}
                    validate={validateField('harUtenlandskNæring', getYesOrNoValidator())}
                />
                {harUtenlandskNæring === YesOrNo.YES && (
                    <Controller
                        name="utenlandskNæring"
                        control={control}
                        defaultValue={[]}
                        rules={{
                            validate: validateField('utenlandskNæring', getListValidator({ required: true })),
                        }}
                        render={({ field }) => (
                            <SifInputGroup
                                name="utenlandskNæring"
                                legend={text('steg.arbeidssituasjon.utenlandskNæring.listTitle')}>
                                <UtenlandskNæringListAndDialog
                                    næringer={field.value}
                                    addButtonLabel={text('steg.arbeidssituasjon.utenlandskNæring.addLabel')}
                                    onChange={(items) => {
                                        field.onChange(items);
                                        void lagre();
                                    }}
                                />
                            </SifInputGroup>
                        )}
                    />
                )}
            </FormLayout.Questions>
        </FormLayout.Section>
    );
};

export const ArbeidssituasjonSteg = () => {
    const { lagretData: kurs } = useStepData<KursSøknadsdata>(SøknadStepId.KURS);
    return kurs ? <ArbeidssituasjonStegContent kurs={kurs} /> : null;
};

const ArbeidssituasjonStegContent = ({ kurs }: { kurs: KursSøknadsdata }) => {
    const { text, locale } = useStepIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { fraOgMed, tilOgMed } = kurs.søknadsperiode;
    const arbeidsgivereQuery = useArbeidsgivere(fraOgMed as ISODate, tilOgMed as ISODate, {
        inkluderAlleAnsettelsesperioder: true,
        frilansoppdrag: true,
    });
    const { methods, onSubmit } = useSøknadStepForm<
        import('@app/types/Soknadsdata').ArbeidssituasjonSøknadsdata,
        ArbeidssituasjonFormValues
    >({
        stepId,
        toFormValues: (data) => ({
            ...toArbeidssituasjonFormValues(data),
            context: { periode: { fraOgMed, tilOgMed }, locale },
        }),
        fromDraft: (values) =>
            cleanupArbeidssituasjonFormValues(
                { ...values, context: { periode: { fraOgMed, tilOgMed }, locale } },
                { fraOgMed, tilOgMed },
            ),
        toSøknadsdata: (values) => toArbeidssituasjonSøknadsdata(values, { fraOgMed, tilOgMed }, locale),
        formOptions: { shouldUnregister: true },
    });
    useEffect(() => {
        methods.register('context');
    }, [methods]);
    const synced = useRef(false);

    useEffect(() => {
        if (synced.current || arbeidsgivereQuery.isPending) {
            return;
        }
        synced.current = true;
        const result = arbeidsgivereQuery.isSuccess
            ? syncArbeidsgivere(arbeidsgivereQuery.data, methods.getValues('ansatt_arbeidsforhold'))
            : { ansatt: [], frilansoppdrag: [] };
        methods.setValue('ansatt_arbeidsforhold', result.ansatt);
        methods.setValue('frilansoppdrag', result.frilansoppdrag);
    }, [arbeidsgivereQuery.data, arbeidsgivereQuery.isPending, arbeidsgivereQuery.isSuccess, methods]);

    const values = useWatch({ control: methods.control });
    const visVerneplikt = skalViseVerneplikt(values as ArbeidssituasjonFormValues, { fraOgMed, tilOgMed });

    useEffect(() => {
        if (!visVerneplikt) {
            methods.setValue('harVærtEllerErVernepliktig', undefined);
            methods.clearErrors('harVærtEllerErVernepliktig');
        }
    }, [methods, visVerneplikt]);

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm
                stepId={stepId}
                methods={methods}
                onSubmit={onSubmit}
                submitDisabled={arbeidsgivereQuery.isPending}>
                {arbeidsgivereQuery.isPending ? (
                    <Box paddingBlock="space-32">
                        <Loader size="3xlarge" />
                    </Box>
                ) : (
                    <FormLayout.Content>
                        <SifGuidePanel>
                            <BodyLong>{text('steg.arbeidssituasjon.veileder.1')}</BodyLong>
                        </SifGuidePanel>
                        <AnsattSeksjon feilet={arbeidsgivereQuery.isError} />
                        <FrilansSeksjon fraOgMed={fraOgMed} tilOgMed={tilOgMed} />
                        <SelvstendigSeksjon fraOgMed={fraOgMed} tilOgMed={tilOgMed} />
                        <UtlandSeksjon />
                        {visVerneplikt && (
                            <FormLayout.Section title={text('steg.arbeidssituasjon.verneplikt.tittel')}>
                                <YesOrNoQuestion
                                    name="harVærtEllerErVernepliktig"
                                    legend={text('steg.arbeidssituasjon.verneplikt.spm')}
                                    description={
                                        <ReadMore header={text('steg.arbeidssituasjon.verneplikt.info.tittel')}>
                                            {text('steg.arbeidssituasjon.verneplikt.info.tekst')}
                                        </ReadMore>
                                    }
                                    validate={validateField('harVærtEllerErVernepliktig', getYesOrNoValidator())}
                                />
                                {values.harVærtEllerErVernepliktig === YesOrNo.NO && (
                                    <FormLayout.QuestionRelatedMessage>
                                        <SifAlert>
                                            <Heading level="2" size="small" spacing>
                                                {text('steg.arbeidssituasjon.jobbInfo.tittel')}
                                            </Heading>
                                            <BodyLong spacing>{text('steg.arbeidssituasjon.jobbInfo.1')}</BodyLong>
                                            <BodyLong spacing>{text('steg.arbeidssituasjon.jobbInfo.2')}</BodyLong>
                                            <BodyLong spacing>{text('steg.arbeidssituasjon.jobbInfo.3')}</BodyLong>
                                            <List>
                                                <List.Item>{text('steg.arbeidssituasjon.jobbInfo.3.1')}</List.Item>
                                                <List.Item>{text('steg.arbeidssituasjon.jobbInfo.3.2')}</List.Item>
                                                <List.Item>{text('steg.arbeidssituasjon.jobbInfo.3.3')}</List.Item>
                                                <List.Item>{text('steg.arbeidssituasjon.jobbInfo.3.4')}</List.Item>
                                            </List>
                                            <Link
                                                href="https://www.nav.no/opplaringspenger"
                                                target="_blank"
                                                rel="noopener noreferrer">
                                                {text('steg.arbeidssituasjon.jobbInfo.4')}
                                            </Link>
                                        </SifAlert>
                                    </FormLayout.QuestionRelatedMessage>
                                )}
                            </FormLayout.Section>
                        )}
                    </FormLayout.Content>
                )}
            </SøknadStepForm>
        </SøknadStep>
    );
};
