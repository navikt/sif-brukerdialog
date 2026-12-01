import { useAppContext } from '@app/context/AppContext';
import { AppText, useAppIntl } from '@app/i18n';
import { BarnSammeAdresse } from '@app/types/BarnSammeAdresse';
import { SøkersRelasjonTilBarnet } from '@app/types/SøkersRelasjonTilBarnet';
import { OmBarnetSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { Box, Heading, ReadMore, Tag } from '@navikt/ds-react';
import { useInnvilgedeVedtakForRegistrerteBarn } from '@sif/api/k9-sak-innsyn';
import { isDevMode } from '@sif/env';
import { createSifFormComponents, useSifValidate, YesOrNo } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm } from '@sif/soknad-app';
import { VelgBarnEkstrainfo, VelgRegistrertBarnPanel } from '@sif/soknad-forms';
import { AriaLiveRegion, FormContentLoader, FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { dateFormatter, getDateToday } from '@sif/utils';
import {
    getFødselsnummerValidator,
    getISODateValidator,
    getRequiredFieldValidator,
    getStringValidator,
    getYesOrNoValidator,
} from '@sif/validation';
import { useEffect, useMemo } from 'react';

import {
    getMinDatoForBarnetsFødselsdato,
    isBarnOver18år,
    toOmBarnetFormValues,
    toOmBarnetSøknadsdata,
    utledVedtakInfoForBarn,
} from './omBarnetStegUtils';
import { ANNET_BARN, OmBarnetFormFields, OmBarnetFormValues } from './types';
import { VedtakForBarnInfo } from './VedtakForBarnInfo';

const { RadioGroup, TextField, Datepicker, Textarea, YesOrNoQuestion } = createSifFormComponents<OmBarnetFormValues>();

const stepId = SøknadStepId.OM_BARNET;

export const OmBarnetSteg = () => {
    const { validateField } = useSifValidate('omBarnetForm');
    const { text } = useAppIntl();
    const { barn: registrerteBarn, søker } = useAppContext();

    const { methods, onSubmit } = useSøknadStepForm<OmBarnetSøknadsdata, OmBarnetFormValues>({
        stepId,
        toFormValues: toOmBarnetFormValues,
        toSøknadsdata: (data) => toOmBarnetSøknadsdata(data, registrerteBarn),
    });

    const { watch } = methods;

    const harRegistrerteBarn = registrerteBarn.length > 0;

    const { vedtak, isLoading: vedtakIsLoading } = useInnvilgedeVedtakForRegistrerteBarn(registrerteBarn);

    const barnetSøknadenGjelder = watch(OmBarnetFormFields.barnetSøknadenGjelder);
    const søknadenGjelderAnnetBarn = barnetSøknadenGjelder === ANNET_BARN;
    const harValgtBarn = !harRegistrerteBarn || barnetSøknadenGjelder !== undefined;

    const valgtBarn =
        harRegistrerteBarn && barnetSøknadenGjelder && barnetSøknadenGjelder !== ANNET_BARN
            ? registrerteBarn.find((b) => b.aktørId === barnetSøknadenGjelder)
            : undefined;

    const vedtakForValgtBarn = utledVedtakInfoForBarn(valgtBarn, vedtak);

    const registrerteBarnEkstrainfo = useMemo<VelgBarnEkstrainfo>(() => {
        const ekstrainfo: VelgBarnEkstrainfo = {};
        Object.entries(vedtak).forEach(([aktørId, barnetsVedtak]) => {
            if (!barnetsVedtak?.harInnvilgedeBehandlinger) {
                return;
            }
            ekstrainfo[aktørId] = (
                <Box marginBlock="space-4 space-2">
                    <Tag data-color="brand-blue" size="small">
                        {barnetsVedtak.vedtakTomDato && barnetsVedtak.førsteMuligeSøknadsdato
                            ? text('omBarnetSteg.harVedtak.tidsbegrenset', {
                                  dato: dateFormatter.compact(barnetsVedtak.vedtakTomDato),
                              })
                            : text('omBarnetSteg.harVedtak.utenTidsbegrensning')}
                    </Tag>
                </Box>
            );
        });
        return ekstrainfo;
    }, [vedtak, text]);

    const sammeAdresse = watch(OmBarnetFormFields.sammeAdresse);
    const søkersRelasjonTilBarnet = watch(OmBarnetFormFields.søkersRelasjonTilBarnet);
    const kroniskEllerFunksjonshemming = watch(OmBarnetFormFields.kroniskEllerFunksjonshemming);
    const høyereRisikoForFravær = watch(OmBarnetFormFields.høyereRisikoForFravær);

    const erFosterforelder =
        (!harRegistrerteBarn || søknadenGjelderAnnetBarn) &&
        søkersRelasjonTilBarnet === SøkersRelasjonTilBarnet.FOSTERFORELDER;
    const visIkkeSammeAdresseAlert = sammeAdresse === BarnSammeAdresse.NEI && !erFosterforelder;
    const visHøyereRisikoSpørsmål = harValgtBarn && kroniskEllerFunksjonshemming === YesOrNo.YES;
    const visHøyereRisikoBeskrivelseSpørsmål = visHøyereRisikoSpørsmål && høyereRisikoForFravær === YesOrNo.YES;

    useEffect(() => {
        if (!søknadenGjelderAnnetBarn) {
            methods.clearErrors([
                OmBarnetFormFields.barnetsFødselsdato,
                OmBarnetFormFields.barnetsFødselsnummer,
                OmBarnetFormFields.barnetsNavn,
                OmBarnetFormFields.søkersRelasjonTilBarnet,
            ]);
        }
    }, [søknadenGjelderAnnetBarn]);

    useEffect(() => {
        if (!visHøyereRisikoBeskrivelseSpørsmål) {
            methods.clearErrors([OmBarnetFormFields.høyereRisikoForFraværBeskrivelse]);
        }
    }, [visHøyereRisikoBeskrivelseSpørsmål]);

    const minDatoForBarnetsFødselsdato = getMinDatoForBarnetsFødselsdato();

    if (vedtakIsLoading) {
        return (
            <SøknadStep stepId={stepId}>
                <FormContentLoader />
            </SøknadStep>
        );
    }

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm
                stepId={stepId}
                methods={methods}
                onSubmit={onSubmit}
                submitDisabled={vedtakForValgtBarn?.kanSøke === false}>
                <FormLayout.Content>
                    <FormLayout.Questions>
                        <Heading size="medium" level="2">
                            <AppText id="omBarnetSteg.spørsmål.barnetSøknadenGjelder" />
                        </Heading>

                        {harRegistrerteBarn && (
                            <VelgRegistrertBarnPanel<OmBarnetFormValues>
                                name={OmBarnetFormFields.barnetSøknadenGjelder}
                                registrerteBarn={registrerteBarn}
                                registrerteBarnEkstrainfo={registrerteBarnEkstrainfo}
                                inkluderAnnetBarn={true}
                                annetBarnLabel={text('omBarnetSteg.valgAnnetBarn')}
                                validate={validateField(
                                    OmBarnetFormFields.barnetSøknadenGjelder,
                                    getRequiredFieldValidator(),
                                )}
                            />
                        )}

                        <AriaLiveRegion
                            politeness="polite"
                            visible={valgtBarn !== undefined && vedtakForValgtBarn !== undefined}>
                            <FormLayout.QuestionRelatedMessage>
                                {valgtBarn && vedtakForValgtBarn && (
                                    <VedtakForBarnInfo barnetsFornavn={valgtBarn.fornavn} vedtak={vedtakForValgtBarn} />
                                )}
                            </FormLayout.QuestionRelatedMessage>
                        </AriaLiveRegion>

                        {(!vedtakForValgtBarn || vedtakForValgtBarn.kanSøke === true) &&
                            (søknadenGjelderAnnetBarn || !harRegistrerteBarn) && (
                                <FormLayout.Section title={text('omBarnetSteg.annetBarn.tittel')}>
                                    <FormLayout.Questions>
                                        <Datepicker
                                            name={OmBarnetFormFields.barnetsFødselsdato}
                                            label={text('omBarnetSteg.spørsmål.barnetsFødselsdato')}
                                            description={text('omBarnetSteg.spørsmål.barnetsFødselsdato.info', {
                                                minFødselsdato: dateFormatter.full(minDatoForBarnetsFødselsdato),
                                            })}
                                            minDate={minDatoForBarnetsFødselsdato}
                                            maxDate={getDateToday()}
                                            validate={validateField(OmBarnetFormFields.barnetsFødselsdato, (value) => {
                                                const dateValidationerror = getISODateValidator({
                                                    required: true,
                                                    min: minDatoForBarnetsFødselsdato,
                                                    max: getDateToday(),
                                                })(value);

                                                if (dateValidationerror) {
                                                    return dateValidationerror;
                                                }
                                                if (isBarnOver18år(value)) {
                                                    return 'barnOver18år';
                                                }
                                                return undefined;
                                            })}
                                        />
                                        <TextField
                                            name={OmBarnetFormFields.barnetsFødselsnummer}
                                            label={text('omBarnetSteg.spørsmål.barnetsFødselsnummer')}
                                            inputMode="numeric"
                                            htmlSize={15}
                                            maxLength={11}
                                            validate={validateField(
                                                OmBarnetFormFields.barnetsFødselsnummer,
                                                getFødselsnummerValidator({
                                                    required: true,
                                                    allowHnr: isDevMode(),
                                                    disallowedValues: [søker.fødselsnummer],
                                                }),
                                            )}
                                        />
                                        <TextField
                                            name={OmBarnetFormFields.barnetsNavn}
                                            label={text('omBarnetSteg.spørsmål.barnetsNavn')}
                                            validate={validateField(
                                                OmBarnetFormFields.barnetsNavn,
                                                getStringValidator({ required: true, maxLength: 50 }),
                                            )}
                                        />
                                        <RadioGroup
                                            name={OmBarnetFormFields.søkersRelasjonTilBarnet}
                                            legend={text('omBarnetSteg.spørsmål.søkersRelasjonTilBarnet')}
                                            radios={[
                                                {
                                                    value: SøkersRelasjonTilBarnet.MOR,
                                                    label: text('omBarnetSteg.relasjon.mor'),
                                                },
                                                {
                                                    value: SøkersRelasjonTilBarnet.FAR,
                                                    label: text('omBarnetSteg.relasjon.far'),
                                                },
                                                {
                                                    value: SøkersRelasjonTilBarnet.ADOPTIVFORELDER,
                                                    label: text('omBarnetSteg.relasjon.adoptivforelder'),
                                                },
                                                {
                                                    value: SøkersRelasjonTilBarnet.FOSTERFORELDER,
                                                    label: text('omBarnetSteg.relasjon.fosterforelder'),
                                                },
                                            ]}
                                            validate={validateField(
                                                OmBarnetFormFields.søkersRelasjonTilBarnet,
                                                getRequiredFieldValidator(),
                                            )}
                                        />
                                    </FormLayout.Questions>
                                </FormLayout.Section>
                            )}

                        {(!vedtakForValgtBarn || vedtakForValgtBarn.kanSøke === true) &&
                            (harValgtBarn || !harRegistrerteBarn) && (
                                <>
                                    <RadioGroup
                                        name={OmBarnetFormFields.sammeAdresse}
                                        legend={text('omBarnetSteg.spørsmål.sammeAdresse')}
                                        radios={[
                                            { value: BarnSammeAdresse.JA, label: text('omBarnetSteg.sammeAdresse.JA') },
                                            {
                                                value: BarnSammeAdresse.JA_DELT_BOSTED,
                                                label: text('omBarnetSteg.sammeAdresse.JA_DELT_BOSTED'),
                                            },
                                            {
                                                value: BarnSammeAdresse.NEI,
                                                label: text('omBarnetSteg.sammeAdresse.NEI'),
                                            },
                                        ]}
                                        validate={validateField(
                                            OmBarnetFormFields.sammeAdresse,
                                            getRequiredFieldValidator(),
                                        )}
                                        description={
                                            <ReadMore header={text('omBarnetSteg.sammeAdresse.hvaBetyrDette')}>
                                                {text('omBarnetSteg.sammeAdresse.hvaBetyrDette.info')}
                                            </ReadMore>
                                        }
                                    />
                                    <AriaLiveRegion visible={visIkkeSammeAdresseAlert}>
                                        <FormLayout.QuestionRelatedMessage>
                                            <SifInfoCard>
                                                <AppText id="omBarnetSteg.alert.ikkeSammeAdresse" />
                                            </SifInfoCard>
                                        </FormLayout.QuestionRelatedMessage>
                                    </AriaLiveRegion>

                                    <YesOrNoQuestion
                                        name={OmBarnetFormFields.kroniskEllerFunksjonshemming}
                                        legend={text('omBarnetSteg.spørsmål.kroniskEllerFunksjonshemming')}
                                        validate={validateField(
                                            OmBarnetFormFields.kroniskEllerFunksjonshemming,
                                            getYesOrNoValidator(),
                                        )}
                                    />
                                    <AriaLiveRegion visible={kroniskEllerFunksjonshemming === YesOrNo.NO}>
                                        <FormLayout.QuestionRelatedMessage>
                                            <SifInfoCard>
                                                <AppText id="omBarnetSteg.alert.ikkeKronisk" />
                                            </SifInfoCard>
                                        </FormLayout.QuestionRelatedMessage>
                                    </AriaLiveRegion>

                                    {visHøyereRisikoSpørsmål && (
                                        <>
                                            <YesOrNoQuestion
                                                name={OmBarnetFormFields.høyereRisikoForFravær}
                                                legend={text('omBarnetSteg.spørsmål.høyereRisikoForFravær')}
                                                validate={validateField(
                                                    OmBarnetFormFields.høyereRisikoForFravær,
                                                    getYesOrNoValidator(),
                                                )}
                                            />
                                            <AriaLiveRegion visible={høyereRisikoForFravær === YesOrNo.NO}>
                                                <FormLayout.QuestionRelatedMessage>
                                                    <SifInfoCard>
                                                        <AppText id="omBarnetSteg.alert.ikkeHøyereRisiko" />
                                                    </SifInfoCard>
                                                </FormLayout.QuestionRelatedMessage>
                                            </AriaLiveRegion>
                                        </>
                                    )}

                                    {visHøyereRisikoBeskrivelseSpørsmål && (
                                        <Textarea
                                            name={OmBarnetFormFields.høyereRisikoForFraværBeskrivelse}
                                            label={text('omBarnetSteg.spørsmål.høyereRisikoForFraværBeskrivelse')}
                                            maxLength={1000}
                                            validate={validateField(
                                                OmBarnetFormFields.høyereRisikoForFraværBeskrivelse,
                                                getStringValidator({
                                                    required: true,
                                                    minLength: 5,
                                                    maxLength: 1000,
                                                    disallowInvalidBackendCharacters: true,
                                                }),
                                            )}
                                        />
                                    )}
                                </>
                            )}
                    </FormLayout.Questions>
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
