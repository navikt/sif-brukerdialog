import { useAppContext } from '@app/context/AppContext';
import { AppText, useAppIntl } from '@app/i18n';
import type { OmBarnetSøknadsdata, RelasjonTilBarnet } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyLong, ReadMore } from '@navikt/ds-react';
import { isDevMode } from '@sif/env';
import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm } from '@sif/soknad-app';
import { VelgRegistrertBarnPanel } from '@sif/soknad-forms';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { dateFormatter, getDagensDatoIOslo, type ISODate } from '@sif/utils';
import {
    getFødselsnummerValidator,
    getISODateValidator,
    getRequiredFieldValidator,
    getStringValidator,
} from '@sif/validation';
import { useEffect, useRef } from 'react';

import { FødselsattestPart } from './FødselsattestPart';
import { InfoForFarVedNyttBarn } from './InfoForFarVedNyttBarn';
import { getBarnetsAlder, toOmBarnetFormValues, toOmBarnetSøknadsdata } from './omBarnetStegUtils';
import { ANNET_BARN, type OmBarnetFormValues } from './types';

const { Checkbox, Datepicker, RadioGroup, Textarea, TextField } = createSifFormComponents<OmBarnetFormValues>();

const stepId = SøknadStepId.OM_BARNET;
const relasjoner: RelasjonTilBarnet[] = ['MOR', 'FAR', 'MEDMOR', 'FOSTERFORELDER', 'ANNET'];
const årsaker = ['NYFØDT', 'BARNET_BOR_I_UTLANDET', 'ANNET'] as const;

const getMinFødselsdato = (): ISODate => {
    const dagensDato = getDagensDatoIOslo();
    return `${Number(dagensDato.slice(0, 4)) - 100}-01-01` as ISODate;
};

export const OmBarnetSteg = () => {
    const { text, locale } = useAppIntl();
    const { validateField } = useSifValidate('omBarnetForm');
    const { registrerteBarn, søker } = useAppContext();
    const { methods, onSubmit, defaultValues } = useSøknadStepForm<OmBarnetSøknadsdata, OmBarnetFormValues>({
        stepId,
        toFormValues: toOmBarnetFormValues,
        toSøknadsdata: (values) => toOmBarnetSøknadsdata(values, registrerteBarn),
    });

    const barnetSøknadenGjelder = methods.watch('barnetSøknadenGjelder');
    const barnetHarIkkeFnr = methods.watch('barnetHarIkkeFnr');
    const årsakManglerIdentitetsnummer = methods.watch('årsakManglerIdentitetsnummer');
    const barnetsFødselsdato = methods.watch('barnetsFødselsdato');
    const relasjonTilBarnet = methods.watch('relasjonTilBarnet');
    const fødselsattest = methods.watch('fødselsattest') ?? [];

    const harRegistrerteBarn = registrerteBarn.length > 0;
    const visAnnetBarn = !harRegistrerteBarn || barnetSøknadenGjelder === ANNET_BARN;
    const visFødselsattest =
        visAnnetBarn && barnetHarIkkeFnr && årsakManglerIdentitetsnummer === 'BARNET_BOR_I_UTLANDET';
    const barnetsAlder = getBarnetsAlder(barnetsFødselsdato);
    const barnEr20ÅrEllerEldre = barnetsAlder !== undefined && barnetsAlder >= 20;
    const harVentendeOpplasting = visFødselsattest && fødselsattest.some((file) => file.pending);
    const tidligereBarnetHarIkkeFnr = useRef(barnetHarIkkeFnr);

    const minFødselsdato = getMinFødselsdato();
    const dagensDato = getDagensDatoIOslo();

    useEffect(() => {
        if (!visAnnetBarn) {
            methods.clearErrors([
                'barnetsFødselsdato',
                'barnetsFødselsnummer',
                'barnetHarIkkeFnr',
                'årsakManglerIdentitetsnummer',
                'barnetsNavn',
                'relasjonTilBarnet',
                'relasjonTilBarnetBeskrivelse',
                'fødselsattest',
            ]);
        }
    }, [methods, visAnnetBarn]);

    useEffect(() => {
        if (tidligereBarnetHarIkkeFnr.current === barnetHarIkkeFnr) {
            return;
        }
        if (barnetHarIkkeFnr) {
            methods.resetField('barnetsFødselsnummer');
        } else {
            methods.resetField('årsakManglerIdentitetsnummer');
            methods.resetField('barnetsFødselsdato');
        }
        tidligereBarnetHarIkkeFnr.current = barnetHarIkkeFnr;
    }, [barnetHarIkkeFnr, methods]);

    useEffect(() => {
        if (relasjonTilBarnet !== 'ANNET') {
            methods.clearErrors('relasjonTilBarnetBeskrivelse');
        }
        if (!visFødselsattest) {
            methods.clearErrors('fødselsattest');
        }
    }, [methods, relasjonTilBarnet, visFødselsattest]);

    const annetBarnSpørsmål = (
        <FormLayout.Questions>
            <Datepicker
                name="barnetsFødselsdato"
                label={text('omBarnetSteg.spørsmål.barnetsFødselsdato')}
                minDate={minFødselsdato}
                maxDate={dagensDato}
                dropdownCaption
                validate={validateField(
                    'barnetsFødselsdato',
                    getISODateValidator({
                        required: true,
                        min: minFødselsdato,
                        max: dagensDato,
                    }),
                    { minDato: dateFormatter.compact(minFødselsdato, locale) },
                )}
            />

            {barnEr20ÅrEllerEldre && (
                <FormLayout.QuestionRelatedMessage>
                    <SifInfoCard>
                        <AppText id="omBarnetSteg.varsel20år" />
                    </SifInfoCard>
                </FormLayout.QuestionRelatedMessage>
            )}

            <TextField
                name="barnetsFødselsnummer"
                label={text('omBarnetSteg.spørsmål.barnetsFødselsnummer')}
                type="tel"
                inputMode="numeric"
                width="xl"
                maxLength={11}
                disabled={barnetHarIkkeFnr}
                validate={
                    barnetHarIkkeFnr
                        ? undefined
                        : validateField(
                              'barnetsFødselsnummer',
                              getFødselsnummerValidator({
                                  required: true,
                                  allowHnr: isDevMode(),
                                  disallowedValues: [søker.fødselsnummer],
                              }),
                          )
                }
            />

            <FormLayout.QuestionBleedTop>
                <Checkbox name="barnetHarIkkeFnr">
                    <AppText id="omBarnetSteg.spørsmål.barnetHarIkkeFnr" />
                </Checkbox>
            </FormLayout.QuestionBleedTop>

            {barnetHarIkkeFnr && (
                <RadioGroup
                    name="årsakManglerIdentitetsnummer"
                    legend={text('omBarnetSteg.spørsmål.årsakManglerIdentitetsnummer')}
                    radios={årsaker.map((årsak) => ({
                        value: årsak,
                        label: text(`omBarnetSteg.årsakManglerIdentitetsnummer.${årsak}`),
                    }))}
                    validate={validateField('årsakManglerIdentitetsnummer', getRequiredFieldValidator())}
                />
            )}

            <TextField
                name="barnetsNavn"
                label={text('omBarnetSteg.spørsmål.barnetsNavn')}
                width="xl"
                validate={validateField('barnetsNavn', getStringValidator({ required: true, maxLength: 50 }), {
                    maks: 50,
                })}
            />

            <RadioGroup
                name="relasjonTilBarnet"
                legend={text('omBarnetSteg.spørsmål.relasjonTilBarnet')}
                radios={relasjoner.map((relasjon) => ({
                    value: relasjon,
                    label: text(`omBarnetSteg.relasjonTilBarnet.${relasjon}`),
                }))}
                validate={validateField('relasjonTilBarnet', getRequiredFieldValidator())}
            />

            {relasjonTilBarnet === 'FAR' && (
                <FormLayout.QuestionRelatedMessage>
                    <InfoForFarVedNyttBarn />
                </FormLayout.QuestionRelatedMessage>
            )}

            {relasjonTilBarnet === 'ANNET' && (
                <Textarea
                    name="relasjonTilBarnetBeskrivelse"
                    label={text('omBarnetSteg.spørsmål.relasjonTilBarnetBeskrivelse')}
                    description={
                        <>
                            <BodyLong>
                                <AppText id="omBarnetSteg.relasjonAnnet.tekst" />
                            </BodyLong>
                            <ReadMoreDescription />
                        </>
                    }
                    maxLength={2000}
                    data-testid="opplysninger-om-barnet-relasjonAnnetBeskrivelse"
                    validate={validateField(
                        'relasjonTilBarnetBeskrivelse',
                        getStringValidator({
                            required: true,
                            maxLength: 2000,
                            disallowInvalidBackendCharacters: true,
                        }),
                        { maks: 2000 },
                    )}
                />
            )}

            {visFødselsattest && (
                <FormLayout.Section
                    title={text('omBarnetSteg.fødselsattest.tittel')}
                    titleLevel={harRegistrerteBarn ? '3' : '2'}>
                    <BodyLong spacing>
                        <AppText id="omBarnetSteg.fødselsattest.info" />
                    </BodyLong>
                    <FødselsattestPart
                        initialFiles={defaultValues.fødselsattest}
                        headingLevel={harRegistrerteBarn ? '4' : '3'}
                    />
                </FormLayout.Section>
            )}
        </FormLayout.Questions>
    );

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm
                stepId={stepId}
                methods={methods}
                onSubmit={onSubmit}
                submitDisabled={harVentendeOpplasting}>
                <FormLayout.Content>
                    {harRegistrerteBarn && (
                        <VelgRegistrertBarnPanel<OmBarnetFormValues>
                            name="barnetSøknadenGjelder"
                            registrerteBarn={registrerteBarn}
                            label={text('omBarnetSteg.spørsmål.barnetSøknadenGjelder')}
                            headingProps={{ level: '2', size: 'medium' }}
                            inkluderAnnetBarn
                            annetBarnLabel={text('omBarnetSteg.valgAnnetBarn')}
                            validate={validateField('barnetSøknadenGjelder', getRequiredFieldValidator())}
                        />
                    )}

                    {visAnnetBarn &&
                        (harRegistrerteBarn ? (
                            <FormLayout.Section
                                title={text('omBarnetSteg.annetBarn.tittel')}
                                titleLevel="2"
                                titleSize="small">
                                {annetBarnSpørsmål}
                            </FormLayout.Section>
                        ) : (
                            annetBarnSpørsmål
                        ))}
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};

const ReadMoreDescription = () => {
    const { text } = useAppIntl();

    return (
        <ReadMore header={text('omBarnetSteg.relasjonAnnet.info.tittel')}>
            <BodyLong>
                <AppText id="omBarnetSteg.relasjonAnnet.info.hjelpetekst.1" />
            </BodyLong>
            <BodyLong spacing>
                <AppText id="omBarnetSteg.relasjonAnnet.info.hjelpetekst.2" />
            </BodyLong>
        </ReadMore>
    );
};
